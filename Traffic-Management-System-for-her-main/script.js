/**
 * Traffic Light Simulation
 * -------------------------
 * A modern, minimal, and highly realistic traffic simulation.
 * Cars travel in one direction (left to right) and obey a premium traffic light.
 * Built with vanilla JavaScript using requestAnimationFrame for performance and smoothness.
 */

// Global list of beautiful, high-contrast colors for modern cars
const CAR_COLORS = [
  '#eb4d4b', // Red
  '#0984e3', // Blue
  '#f5f6fa', // White
  '#2d3436', // Black
  '#fbc531'  // Yellow
];

/**
 * Class representing the Road environment
 */
class Road {
  constructor() {
    this.width = window.innerWidth;
    this.zebraCrossingX = 0;
    this.stopLineX = 0;
    this.recalculatePositions();

    // Listen to window resizing to ensure perfect layout responsiveness
    window.addEventListener('resize', () => this.recalculatePositions());
  }

  /**
   * Recalculate coordinates based on current window/container width
   */
  recalculatePositions() {
    this.width = window.innerWidth;
    
    // Zebra crossing starts at 65% of the screen width (35% from the right, as defined in CSS)
    this.zebraCrossingX = this.width * 0.65;
    
    // The stop line sits exactly before the zebra crossing (offset by 95px as defined in CSS)
    this.stopLineX = this.zebraCrossingX - 95;
  }
}

/**
 * Class representing the active Traffic Light Controller
 */
class TrafficLight {
  constructor() {
    this.state = 'green'; // 'green' | 'yellow' | 'red'
    this.timer = 0; // ms elapsed in current phase

    // Durations for each light phase as specified
    this.durations = {
      green: 8000,   // 8 seconds
      yellow: 3000,  // 3 seconds
      red: 8000      // 8 seconds
    };

    // DOM cache for the lights
    this.domRed = document.getElementById('light-red');
    this.domYellow = document.getElementById('light-yellow');
    this.domGreen = document.getElementById('light-green');

    this.updateDom();
  }

  /**
   * Main state machine transition check
   * @param {number} deltaTime - Time elapsed since last frame in milliseconds
   */
  update(deltaTime) {
    this.timer += deltaTime;

    const currentDuration = this.durations[this.state];
    if (this.timer >= currentDuration) {
      this.timer -= currentDuration; // Keep remainder for accuracy
      this.transitionToNextState();
    }
  }

  /**
   * Transition traffic light to its next logical phase in the continuous cycle
   */
  transitionToNextState() {
    if (this.state === 'green') {
      this.state = 'yellow';
    } else if (this.state === 'yellow') {
      this.state = 'red';
    } else {
      this.state = 'green';
    }
    this.updateDom();
  }

  /**
   * Update DOM element classes to apply visual active styles & glows
   */
  updateDom() {
    // Remove active classes from all lights
    this.domRed.classList.remove('active');
    this.domYellow.classList.remove('active');
    this.domGreen.classList.remove('active');

    // Add active class to current state
    if (this.state === 'red') {
      this.domRed.classList.add('active');
    } else if (this.state === 'yellow') {
      this.domYellow.classList.add('active');
    } else if (this.state === 'green') {
      this.domGreen.classList.add('active');
    }
  }
}

/**
 * Class representing an individual Car in the simulation
 */
class Car {
  constructor(id, container) {
    this.id = id;
    this.container = container;
    
    // Aesthetic Attributes
    this.color = CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)];
    this.length = 120; // Matches CSS width (120px)

    // Physics Attributes
    this.x = 0; // Front of the car coordinate
    this.speed = 0; // Current speed (pixels per frame)
    
    // Assign a slightly randomized preferred speed for realism (2.3 to 3.5 px/frame)
    this.normalSpeed = 2.3 + Math.random() * 1.2;

    // Decisive behavior state when approaching yellow light
    this.yellowDecision = null; // null | 'stop' | 'go'

    // Create and insert DOM elements
    this.element = this.createDomElement();
    this.container.appendChild(this.element);

    // Cache wheel references for high-performance direct transformations
    this.wheelBack = this.element.querySelector('.wheel-back');
    this.wheelFront = this.element.querySelector('.wheel-front');
  }

  /**
   * Create the full SVG-based HTML element for the modern car profile
   */
  createDomElement() {
    const el = document.createElement('div');
    el.className = 'car';
    el.id = `car-${this.id}`;
    
    // Set up the high-quality modular vector SVG
    el.innerHTML = `
      <svg viewBox="0 0 120 40" class="car-svg">
        <!-- Under-car dynamic soft drop shadow -->
        <ellipse cx="60" cy="37" rx="54" ry="4" fill="rgba(0,0,0,0.28)" />
        
        <!-- Sleek modern car body -->
        <path d="M 12 28
                 C 8 28, 5 26, 5 21
                 C 5 17, 14 16, 17 16
                 C 28 16, 35 5, 52 4
                 L 84 4
                 C 98 4, 104 16, 112 16
                 L 115 16
                 C 119 16, 121 20, 121 24
                 C 121 28, 117 29, 112 29
                 Z" fill="${this.color}" />

        <!-- Dark glass windows with elegant metallic rim -->
        <path d="M 35 15 
                 L 49 6
                 L 82 6
                 L 92 15
                 Z" 
              fill="#1e272e" stroke="#2f3542" stroke-width="0.5" />
        
        <!-- Window dividing pillars & reflection highlights -->
        <line x1="62" y1="6" x2="62" y2="15" stroke="#747d8c" stroke-width="1.5" />
        <path d="M 49 6 L 58 6 L 50 15 L 41 15 Z" fill="#ffffff" opacity="0.18" />
        <path d="M 66 6 L 75 6 L 71 15 L 62 15 Z" fill="#ffffff" opacity="0.12" />

        <!-- High-quality headlights & taillights with custom glow details -->
        <!-- Taillight (red gradient) -->
        <path d="M 5 19 Q 4 20 4 22 L 8 23 Z" fill="#ff4757" />
        <path d="M 4 20 Q 3 21 3 22 L 6 22.5 Z" fill="#ff6b81" opacity="0.8" />
        
        <!-- Headlight (amber-yellow gradient) -->
        <path d="M 119 19 Q 121 20 121 22 L 117 23 Z" fill="#eccc68" />
        <path d="M 120 20 Q 121 21 121 22 L 118 22.5 Z" fill="#ffa502" opacity="0.8" />

        <!-- Chrome bumper accents -->
        <path d="M 112 28 Q 116 28 118 26" fill="none" stroke="#f1f2f6" stroke-width="1.5" stroke-linecap="round" />
        <path d="M 12 28 Q 7 28 5 26" fill="none" stroke="#f1f2f6" stroke-width="1.5" stroke-linecap="round" />

        <!-- Wheel Arches (dark voids behind wheels) -->
        <path d="M 16 29 A 11 11 0 0 1 36 29" fill="#111" />
        <path d="M 74 29 A 11 11 0 0 1 94 29" fill="#111" />

        <!-- Back Wheel Group -->
        <g class="wheel wheel-back" transform="translate(26, 29)">
          <circle cx="0" cy="0" r="10" fill="#1e272e" stroke="#2f3542" stroke-width="1" />
          <circle cx="0" cy="0" r="8" fill="#2f3542" />
          <!-- Alloy Rim -->
          <circle cx="0" cy="0" r="6" fill="#f1f2f6" />
          <circle cx="0" cy="0" r="4.5" fill="#ced6e0" />
          <!-- Sleek Spokes -->
          <line x1="0" y1="-6" x2="0" y2="6" stroke="#2f3542" stroke-width="1.2" />
          <line x1="-6" y1="0" x2="6" y2="0" stroke="#2f3542" stroke-width="1.2" />
          <circle cx="0" cy="0" r="2" fill="#57606f" />
        </g>

        <!-- Front Wheel Group -->
        <g class="wheel wheel-front" transform="translate(84, 29)">
          <circle cx="0" cy="0" r="10" fill="#1e272e" stroke="#2f3542" stroke-width="1" />
          <circle cx="0" cy="0" r="8" fill="#2f3542" />
          <!-- Alloy Rim -->
          <circle cx="0" cy="0" r="6" fill="#f1f2f6" />
          <circle cx="0" cy="0" r="4.5" fill="#ced6e0" />
          <!-- Sleek Spokes -->
          <line x1="0" y1="-6" x2="0" y2="6" stroke="#2f3542" stroke-width="1.2" />
          <line x1="-6" y1="0" x2="6" y2="0" stroke="#2f3542" stroke-width="1.2" />
          <circle cx="0" cy="0" r="2" fill="#57606f" />
        </g>
      </svg>
    `;
    return el;
  }

  /**
   * Calculate physical target speed and update the current speed towards it.
   * Leverages a smooth proportional controller and realistic deceleration curves.
   * 
   * @param {number|null} targetStopX - Destination X coordinate if required to stop, otherwise null
   * @param {Car|null} frontCar - The car directly in front of this car
   */
  updateSpeed(targetStopX, frontCar) {
    let targetSpeed = this.normalSpeed;

    // Case 1: Decelerating smoothly for a target stop line (red light or queue)
    if (targetStopX !== null) {
      const gapToStop = targetStopX - this.x;
      if (gapToStop > 0) {
        // Slow down quadratically as we get closer than 160px to our stopping marker
        const decelerateDistance = 160; 
        const factor = Math.max(0, Math.min(1, gapToStop / decelerateDistance));
        const easedFactor = factor * factor; // Smooth quadratic ease-out
        targetSpeed = Math.min(targetSpeed, this.normalSpeed * easedFactor);
      } else {
        targetSpeed = 0;
      }
    }

    // Case 2: Maintaining safe following distance behind the front car to prevent collisions
    if (frontCar) {
      const gapToFront = (frontCar.x - frontCar.length) - this.x;
      const minGap = 22; // Absolute minimum static buffer (pixels) when stopped
      const safeGap = minGap + this.speed * 16; // Dynamic safe gap proportional to current speed

      if (gapToFront < safeGap) {
        if (gapToFront <= minGap) {
          // If spacing violates minimum bound, stop immediately
          targetSpeed = 0;
        } else {
          // Scale target speed proportionally based on remaining safe buffer
          const gapRatio = (gapToFront - minGap) / (safeGap - minGap);
          // Scale front car's speed as a cap, ensuring we don't overtake
          const followingSpeed = frontCar.speed * gapRatio;
          targetSpeed = Math.min(targetSpeed, followingSpeed);
        }
      }
    }

    // Smooth physics acceleration & deceleration boundaries
    const maxAccel = 0.05; // Natural smooth throttle
    const maxDecel = 0.12; // Natural smooth braking

    if (this.speed < targetSpeed) {
      this.speed = Math.min(targetSpeed, this.speed + maxAccel);
    } else if (this.speed > targetSpeed) {
      // Allow slightly faster braking if stopping urgently (targetSpeed is 0)
      const decelRate = (targetSpeed === 0 && this.speed > 1) ? maxDecel * 1.6 : maxDecel;
      this.speed = Math.max(targetSpeed, this.speed - decelRate);
    }

    // Boundary check
    if (this.speed < 0) this.speed = 0;
  }

  /**
   * Apply speed to update horizontal position and sync DOM representation
   */
  update() {
    this.x += this.speed;

    // Use highly performant GPU translation instead of left modifications
    // x represents the front edge. Left edge of DOM is (x - length)
    this.element.style.transform = `translateX(${this.x - this.length}px)`;

    // Calculate rotation angle of wheels based on rolling-without-slipping formula
    // Angle (degrees) = (distance / wheelRadius) * (180 / PI).
    // Let's simplify with a fixed speed-multiplier for clean rotation visuals.
    const angle = (this.x * 6.5) % 360;
    
    if (this.wheelBack && this.wheelFront) {
      this.wheelBack.setAttribute('transform', `translate(26, 29) rotate(${angle})`);
      this.wheelFront.setAttribute('transform', `translate(84, 29) rotate(${angle})`);
    }
  }

  /**
   * Safely remove the car's elements from the screen
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}

/**
 * Class representing the overall Simulation Controller
 */
class Simulation {
  constructor() {
    this.road = new Road();
    this.trafficLight = new TrafficLight();
    this.carsContainer = document.getElementById('cars-container');
    
    this.cars = [];
    this.nextCarId = 1;

    // Spawning frequency variables
    this.spawnTimer = 0;
    this.spawnInterval = 2000; // Attempt to spawn every 2 seconds

    // Pre-populate with initial cars across the road for an immediate lively experience
    this.prepopulateCars();
  }

  /**
   * Pre-populate some cars already moving on the road at start
   */
  prepopulateCars() {
    // We can seed 3-4 cars at different initial x coordinates
    const initialPositions = [
      this.road.width * 0.1,
      this.road.width * 0.28,
      this.road.width * 0.45,
      this.road.width * 0.8  // This car starts already past the crossing
    ];

    initialPositions.forEach(x => {
      const car = new Car(this.nextCarId++, this.carsContainer);
      car.x = x;
      car.speed = car.normalSpeed; // Start at normal speed
      car.update();
      this.cars.push(car);
    });

    // Make sure cars are correctly ordered (right to left)
    this.cars.sort((a, b) => b.x - a.x);
  }

  /**
   * Spawn a new car from the left boundary
   */
  spawnCar() {
    const car = new Car(this.nextCarId++, this.carsContainer);
    car.x = 0; // Starts just entering the left edge
    this.cars.push(car);
  }

  /**
   * Core frame update cycle
   * @param {number} deltaTime - Time elapsed since last frame in ms
   */
  update(deltaTime) {
    // 1. Update the traffic light cycle
    this.trafficLight.update(deltaTime);

    // 2. Handle car spawning timer and logic
    this.spawnTimer += deltaTime;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      
      // Safety spawn check: Ensure there is no car blocking the spawn point
      const leftmostCar = this.cars[this.cars.length - 1];
      // Require a minimum gap of car length + safe gap + random buffer
      if (!leftmostCar || leftmostCar.x > (120 + 90 + Math.random() * 120)) {
        this.spawnCar();
        // Slightly randomize the next interval for natural timing variations
        this.spawnInterval = 1600 + Math.random() * 1500;
      }
    }

    // 3. Ensure cars are strictly sorted from right to left (descending x)
    // This allows robust linear calculation of queues and following distances.
    this.cars.sort((a, b) => b.x - a.x);

    // 4. Calculate target stop lines and update physics for each car
    let nextQueueStopX = this.road.stopLineX;

    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      let targetStopX = null;
      let mustStopForLight = false;

      // Determine signal obedience based on current traffic light state
      if (this.trafficLight.state === 'red') {
        // Red light: Must stop if they haven't crossed the stop line
        if (car.x <= this.road.stopLineX + 8) {
          mustStopForLight = true;
        }
      } else if (this.trafficLight.state === 'yellow') {
        // Yellow light: Make an irreversible decision as they approach
        if (car.x <= this.road.stopLineX + 8) {
          if (car.yellowDecision === null) {
            const distToStop = this.road.stopLineX - car.x;
            // Committing zone: If closer than 130px, proceed. Otherwise, slow down and stop.
            car.yellowDecision = (distToStop < 130) ? 'go' : 'stop';
          }
          mustStopForLight = (car.yellowDecision === 'stop');
        }
      } else {
        // Green light: Clear decisions so they reset for the next cycle
        car.yellowDecision = null;
      }

      // If the car needs to stop, allocate it to the back of the queue
      if (mustStopForLight) {
        targetStopX = nextQueueStopX;
        // The next car in queue must stop 24px behind this car's rear
        nextQueueStopX = nextQueueStopX - car.length - 24;
      }

      // Pass the queue limit and the preceding car to the physics solver
      car.updateSpeed(targetStopX, this.cars[i - 1] || null);
    }

    // 5. Apply physics positions and update wheel rotation render states
    this.cars.forEach(car => car.update());

    // 6. Garbage collect cars that have fully exited the right screen boundary
    this.cars = this.cars.filter(car => {
      const hasExited = car.x - car.length > this.road.width;
      if (hasExited) {
        car.destroy();
        return false;
      }
      return true;
    });
  }
}

// Instantiate and initiate the simulation once the document loads
window.addEventListener('DOMContentLoaded', () => {
  const simulation = new Simulation();
  let lastTime = 0;

  // Primary animation render loop
  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    // Cap deltaTime to avoid physics glitches on browser tab hibernation
    const cappedDelta = Math.min(deltaTime, 100);

    simulation.update(cappedDelta);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
});
