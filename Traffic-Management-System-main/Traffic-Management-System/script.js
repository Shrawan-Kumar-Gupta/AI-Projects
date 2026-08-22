/**
 * Traffic Management System Simulation - Vanilla JS
 */
document.addEventListener('DOMContentLoaded', () => {
  const SIGNAL_STATES = { GREEN: 'GREEN', YELLOW: 'YELLOW', RED: 'RED' };
  const SIGNAL_TIMINGS = { GREEN: 5000, YELLOW: 2000, RED: 5000 };

  let currentSignal = SIGNAL_STATES.GREEN;
  let signalTimer = 0;

  const CAR_CONFIGS = [
    { id: 'car-0', colorClass: 'car-red' },
    { id: 'car-1', colorClass: 'car-blue' },
    { id: 'car-2', colorClass: 'car-yellow' },
    { id: 'car-3', colorClass: 'car-white' },
    { id: 'car-4', colorClass: 'car-police' }
  ];

  const CAR_LENGTH = 76;
  const NORMAL_SPEED = 4.0;
  const YELLOW_SPEED = 1.8;
  const SAFE_GAP = 30;
  const DECEL_DIST = 110;

  const carsContainer = document.getElementById('cars-container');
  const stopLineElem = document.getElementById('stop-line');
  const roadSurfaceElem = document.querySelector('.road-surface');
  const cars = [];

  function initCars() {
    const stopX = stopLineElem ? stopLineElem.offsetLeft : 600;

    CAR_CONFIGS.forEach((cfg, index) => {
      const carEl = document.createElement('div');
      carEl.className = `car ${cfg.colorClass}`;
      carEl.id = cfg.id;
      carEl.innerHTML = `
        <div class="wheel wheel-fl"></div><div class="wheel wheel-fr"></div>
        <div class="wheel wheel-rl"></div><div class="wheel wheel-rr"></div>
        <div class="car-body">
          <div class="headlight top"></div><div class="headlight bottom"></div>
          <div class="taillight top"></div><div class="taillight bottom"></div>
          <div class="windshield-front"></div><div class="car-roof"></div><div class="windshield-rear"></div>
        </div>
      `;
      carsContainer.appendChild(carEl);

      const initialX = stopX - 20 - (index * (CAR_LENGTH + SAFE_GAP + 35));
      cars.push({ id: cfg.id, el: carEl, x: initialX, speed: NORMAL_SPEED });
    });
    updateCarsDOM();
  }

  function setSignal(state) {
    currentSignal = state;
    const housing = document.getElementById('traffic-light');
    if (!housing) return;
    housing.querySelectorAll('.light').forEach(l => l.classList.remove('active'));
    if (state === SIGNAL_STATES.RED) housing.querySelector('.light.red').classList.add('active');
    if (state === SIGNAL_STATES.YELLOW) housing.querySelector('.light.yellow').classList.add('active');
    if (state === SIGNAL_STATES.GREEN) housing.querySelector('.light.green').classList.add('active');
  }

  function updateCarsDOM() {
    cars.forEach(c => {
      c.el.style.transform = `translateX(${c.x - CAR_LENGTH}px)`;
    });
  }

  let lastTimestamp = performance.now();

  function animate(timestamp) {
    const deltaTime = timestamp - lastTimestamp;
    lastTimestamp = timestamp;

    signalTimer += deltaTime;
    if (currentSignal === SIGNAL_STATES.GREEN && signalTimer >= SIGNAL_TIMINGS.GREEN) {
      signalTimer = 0; setSignal(SIGNAL_STATES.YELLOW);
    } else if (currentSignal === SIGNAL_STATES.YELLOW && signalTimer >= SIGNAL_TIMINGS.YELLOW) {
      signalTimer = 0; setSignal(SIGNAL_STATES.RED);
    } else if (currentSignal === SIGNAL_STATES.RED && signalTimer >= SIGNAL_TIMINGS.RED) {
      signalTimer = 0; setSignal(SIGNAL_STATES.GREEN);
    }

    const roadWidth = roadSurfaceElem ? roadSurfaceElem.clientWidth : 1200;
    const stopX = stopLineElem ? stopLineElem.offsetLeft : 600;
    const sortedCars = [...cars].sort((a, b) => b.x - a.x);

    for (let i = 0; i < sortedCars.length; i++) {
      const c = sortedCars[i];
      let targetStopX = Infinity;

      if (currentSignal === SIGNAL_STATES.RED && c.x <= stopX) {
        targetStopX = stopX;
      }

      if (i > 0) {
        const carAhead = sortedCars[i - 1];
        if (carAhead.x > c.x) {
          const aheadLimit = carAhead.x - CAR_LENGTH - SAFE_GAP;
          if (aheadLimit < targetStopX) targetStopX = aheadLimit;
        }
      }

      let targetSpeed = NORMAL_SPEED;
      if (currentSignal === SIGNAL_STATES.YELLOW && c.x <= stopX) {
        targetSpeed = YELLOW_SPEED;
      }

      const distToStop = targetStopX - c.x;

      if (distToStop <= 0.5) {
        targetSpeed = 0; c.x = targetStopX; c.speed = 0;
      } else if (distToStop < DECEL_DIST) {
        const brakeRatio = Math.max(0, distToStop / DECEL_DIST);
        const maxSpeedForDist = Math.max(0.1, NORMAL_SPEED * Math.pow(brakeRatio, 1.4));
        targetSpeed = Math.min(targetSpeed, maxSpeedForDist);
      }

      if (c.speed < targetSpeed) {
        c.speed = Math.min(targetSpeed, c.speed + 0.12);
      } else if (c.speed > targetSpeed) {
        c.speed = Math.max(targetSpeed, c.speed - 0.20);
      }

      if (targetStopX !== Infinity && c.x + c.speed >= targetStopX) {
        c.x = targetStopX; c.speed = 0;
      } else {
        c.x += c.speed;
      }

      if (c.x - CAR_LENGTH > roadWidth + 100) {
        let minRear = Infinity;
        cars.forEach(other => {
          if (other !== c) {
            const rear = other.x - CAR_LENGTH;
            if (rear < minRear) minRear = rear;
          }
         });
        c.x = Math.min(-80, minRear - SAFE_GAP);
        c.speed = NORMAL_SPEED;
      }
    }

    updateCarsDOM();
    requestAnimationFrame(animate);
  }

  if (carsContainer) {
    initCars();
    requestAnimationFrame(animate);
  }
});
