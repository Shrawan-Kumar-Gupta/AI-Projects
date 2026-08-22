import * as THREE from 'three';
import { CarSpecs, CarCustomization } from '../../types/game';
import { ControlInputs } from '../../types/gesture';
import { clamp } from '../../utils/mathUtils';
import { soundEngine } from '../audio/soundEngine';

export interface VehiclePhysicsState {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  quaternion: THREE.Quaternion;
  velocity: THREE.Vector3;
  speedKmh: number;
  rpm: number;
  gear: number;
  steeringAngle: number;
  bodyRoll: number;
  bodyPitch: number;
  isDrifting: boolean;
  driftAngle: number;
  driftScore: number;
  driftMultiplier: number;
  nitroLevel: number;
  isNitroActive: boolean;
  distanceOnTrack: number;
  lap: number;
  isColliding: boolean;
  headlightsOn: boolean;
  hornActive: boolean;
}

export class VehiclePhysicsEngine {
  private pos = new THREE.Vector3(0, 0.2, 0);
  private rot = new THREE.Euler(0, 0, 0, 'YXZ');
  private quat = new THREE.Quaternion();
  private vel = new THREE.Vector3(0, 0, 0);

  private speedKmh = 0;
  private rpm = 1000;
  private gear = 1;
  private steeringAngle = 0;
  private bodyRoll = 0;
  private bodyPitch = 0;

  private isDrifting = false;
  private driftAngle = 0;
  private currentDriftScore = 0;
  private driftMultiplier = 1;
  private nitroLevel = 100;
  private isNitroActive = false;

  private distanceOnTrack = 0;
  private lap = 1;
  private headlightsOn = true;

  // Track spline curve
  private trackSpline: THREE.CatmullRomCurve3 | null = null;
  private trackWidth = 24;

  public setTrackSpline(spline: THREE.CatmullRomCurve3, width: number = 24) {
    this.trackSpline = spline;
    this.trackWidth = width;
  }

  public resetPosition(startPoint: THREE.Vector3, startHeading: number = 0) {
    this.pos.copy(startPoint);
    this.rot.set(0, startHeading, 0);
    this.quat.setFromEuler(this.rot);
    this.vel.set(0, 0, 0);
    this.speedKmh = 0;
    this.rpm = 1000;
    this.gear = 1;
    this.steeringAngle = 0;
    this.bodyRoll = 0;
    this.bodyPitch = 0;
    this.isDrifting = false;
    this.driftAngle = 0;
    this.currentDriftScore = 0;
    this.driftMultiplier = 1;
    this.nitroLevel = 100;
    this.isNitroActive = false;
    this.distanceOnTrack = 0;
    this.lap = 1;
  }

  public update(
    delta: number,
    inputs: ControlInputs,
    carSpecs: CarSpecs,
    customization: CarCustomization,
    surfaceGrip: number = 0.9
  ): VehiclePhysicsState {
    const dt = Math.min(delta, 0.05); // cap at 50ms to avoid physics exploding

    // 1. Steering & Response
    const maxSteerAngle = (carSpecs.handling / 100) * 0.55; // radians
    const targetSteerAngle = -inputs.steering * maxSteerAngle;
    this.steeringAngle = THREE.MathUtils.lerp(this.steeringAngle, targetSteerAngle, dt * 12);

    // 2. Throttle, Braking, Nitro & Reverse
    const topSpeedMs = ((carSpecs.topSpeed * (inputs.nitro && this.nitroLevel > 0 ? 1.3 : 1.0)) / 3.6);
    const accelForce = (carSpecs.acceleration / 100) * 22; // m/s^2
    const brakeForce = (carSpecs.braking / 100) * 35;

    // Nitro handling
    if (inputs.nitro && this.nitroLevel > 0 && inputs.throttle > 0) {
      this.isNitroActive = true;
      this.nitroLevel = Math.max(0, this.nitroLevel - dt * 25);
      soundEngine.setNitroSound(true);
    } else {
      this.isNitroActive = false;
      this.nitroLevel = Math.min(100, this.nitroLevel + dt * 8); // Auto recharge slowly
    }

    // Forward direction vector
    const forwardVec = new THREE.Vector3(0, 0, -1).applyQuaternion(this.quat);
    const rightVec = new THREE.Vector3(1, 0, 0).applyQuaternion(this.quat);

    // Current forward speed in m/s
    let currentForwardSpeed = this.vel.dot(forwardVec);

    if (inputs.throttle > 0 && !inputs.reverse) {
      const accelMultiplier = Math.max(0.1, 1.0 - Math.abs(currentForwardSpeed) / topSpeedMs);
      const thrust = (accelForce + (this.isNitroActive ? 18 : 0)) * accelMultiplier * inputs.throttle * dt;
      this.vel.addScaledVector(forwardVec, thrust);
    } else if (inputs.brake > 0) {
      const brakeDecel = brakeForce * inputs.brake * dt;
      if (currentForwardSpeed > 0.5) {
        currentForwardSpeed = Math.max(0, currentForwardSpeed - brakeDecel);
        this.vel.copy(forwardVec).multiplyScalar(currentForwardSpeed);
      } else if (inputs.reverse) {
        // Reverse drive
        this.vel.addScaledVector(forwardVec, -accelForce * 0.4 * dt);
      }
    } else {
      // Natural air resistance and friction damping
      this.vel.multiplyScalar(Math.pow(0.985, dt * 60));
    }

    // 3. Drifting & Lateral Grip
    const lateralVel = this.vel.dot(rightVec);
    const effectiveGrip = (carSpecs.grip / 100) * surfaceGrip;

    if (inputs.drift && Math.abs(currentForwardSpeed) > 8) {
      this.isDrifting = true;
      const driftPower = (1.1 - effectiveGrip) * 0.85;
      this.driftAngle = THREE.MathUtils.lerp(this.driftAngle, -inputs.steering * 0.45, dt * 8);
      this.vel.addScaledVector(rightVec, -lateralVel * (1.0 - driftPower) * dt * 8);

      // Accumulate drift score
      const addedPoints = Math.round(Math.abs(currentForwardSpeed) * Math.abs(this.driftAngle) * 80 * dt);
      this.currentDriftScore += addedPoints;
      this.driftMultiplier = Math.min(4, 1 + Math.floor(this.currentDriftScore / 500));

      soundEngine.setSkidSound(true);
    } else {
      this.isDrifting = false;
      this.driftAngle = THREE.MathUtils.lerp(this.driftAngle, 0, dt * 10);
      this.vel.addScaledVector(rightVec, -lateralVel * effectiveGrip * 15 * dt);
      soundEngine.setSkidSound(false);
    }

    // 4. Turning & Yaw Rotation
    if (Math.abs(currentForwardSpeed) > 0.2) {
      const turnSpeed = (this.steeringAngle + this.driftAngle) * (currentForwardSpeed / 15) * dt;
      this.rot.y += turnSpeed;
      this.quat.setFromEuler(this.rot);
    }

    // 5. Update Position
    this.pos.addScaledVector(this.vel, dt);

    // Speed in km/h
    this.speedKmh = Math.abs(this.vel.length()) * 3.6;

    // 6. RPM & Gear Calculation
    const speedRatio = Math.min(1.0, this.speedKmh / carSpecs.topSpeed);
    this.gear = Math.min(6, Math.max(1, Math.floor(speedRatio * 5.8) + 1));
    const gearSpeedMin = ((this.gear - 1) / 6) * carSpecs.topSpeed;
    const gearSpeedMax = (this.gear / 6) * carSpecs.topSpeed;
    const speedInGearRatio = (this.speedKmh - gearSpeedMin) / Math.max(1, gearSpeedMax - gearSpeedMin);
    this.rpm = 1000 + Math.min(7200, speedInGearRatio * 7200);

    // Update sound engine
    soundEngine.updateEngineRpm(this.rpm, this.speedKmh);

    // 7. Body Pitch & Roll Dynamics
    this.bodyRoll = THREE.MathUtils.lerp(this.bodyRoll, -inputs.steering * (this.speedKmh / 200) * 0.12, dt * 10);
    this.bodyPitch = THREE.MathUtils.lerp(this.bodyPitch, (inputs.throttle - inputs.brake) * 0.08, dt * 10);

    // 8. Track Collision / Boundary Check
    let isColliding = false;
    if (this.trackSpline) {
      const trackPoint = this.trackSpline.getPointAt(Math.max(0, Math.min(1, this.distanceOnTrack % 1.0)));
      const distFromCenter = this.pos.distanceTo(trackPoint);
      if (distFromCenter > this.trackWidth / 2) {
        isColliding = true;
        // Bounce back inside track
        const reboundDir = new THREE.Vector3().subVectors(trackPoint, this.pos).normalize();
        this.pos.addScaledVector(reboundDir, 0.4);
        this.vel.multiplyScalar(0.7);
        soundEngine.playCollision();
      }
    }

    // 9. Distance on track progression
    if (this.trackSpline) {
      const totalLen = this.trackSpline.getLength();
      this.distanceOnTrack += (currentForwardSpeed * dt) / totalLen;
    }

    // Headlights toggle
    if (inputs.headlights) {
      this.headlightsOn = !this.headlightsOn;
    }

    // Horn trigger
    if (inputs.horn) {
      soundEngine.playHorn();
    }

    return {
      position: this.pos.clone(),
      rotation: this.rot.clone(),
      quaternion: this.quat.clone(),
      velocity: this.vel.clone(),
      speedKmh: this.speedKmh,
      rpm: this.rpm,
      gear: this.gear,
      steeringAngle: this.steeringAngle,
      bodyRoll: this.bodyRoll,
      bodyPitch: this.bodyPitch,
      isDrifting: this.isDrifting,
      driftAngle: this.driftAngle,
      driftScore: this.currentDriftScore,
      driftMultiplier: this.driftMultiplier,
      nitroLevel: this.nitroLevel,
      isNitroActive: this.isNitroActive,
      distanceOnTrack: this.distanceOnTrack,
      lap: this.lap,
      isColliding,
      headlightsOn: this.headlightsOn,
      hornActive: inputs.horn
    };
  }
}

export const vehiclePhysics = new VehiclePhysicsEngine();
