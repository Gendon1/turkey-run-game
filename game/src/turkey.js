// The turkey itself: where it is, how it moves, and how it is drawn. The bird
// runs at a fixed spot on the screen while the world scrolls past; jumping
// and sliding are the only two moves, and both are forgiving — a jump pressed
// a hair before landing still counts, so a narrow escape feels fair.

import { MOVES, RUN } from './config.js';

const COYOTE_SECONDS = 0.09;
// A jump pressed a little before landing still counts: the press is held
// for almost a third of a second, so landing and jumping again over the
// next hazard in a tight pair feels fair instead of fiddly.
const BUFFER_SECONDS = 0.3;

export function createTurkey() {
  const turkey = {
    x: 150,
    y: RUN.groundY - RUN.height,
    vy: 0,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    coyoteTimer: 0,
    bufferTimer: 0,
    runCycle: 0,
    facing: 1,
  };

  turkey.width = RUN.width;
  turkey.height = RUN.height;

  turkey.reset = () => {
    turkey.y = RUN.groundY - RUN.height;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.sliding = false;
    turkey.slideTimer = 0;
    turkey.coyoteTimer = 0;
    turkey.bufferTimer = 0;
    turkey.runCycle = 0;
  };

  turkey.pressJump = () => {
    turkey.bufferTimer = BUFFER_SECONDS;
  };

  turkey.pressSlide = () => {
    if (turkey.onGround && !turkey.sliding) {
      turkey.sliding = true;
      turkey.slideTimer = MOVES.slideSeconds;
    }
  };

  turkey.step = (dt, jumpHeld, slideHeld) => {
    turkey.runCycle += dt * 14;
    if (turkey.bufferTimer > 0) turkey.bufferTimer -= dt;
    if (turkey.coyoteTimer > 0) turkey.coyoteTimer -= dt;

    if (turkey.sliding) {
      // A slide is a committed move: once started it runs its full time,
      // even if the key is released halfway through — the knife is still
      // passing overhead, and standing up early is how birds get caught.
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0) turkey.sliding = false;
    }

    if (turkey.bufferTimer > 0 && (turkey.onGround || turkey.coyoteTimer > 0)) {
      turkey.vy = -MOVES.jumpVelocity;
      turkey.onGround = false;
      turkey.sliding = false;
      turkey.bufferTimer = 0;
      turkey.coyoteTimer = 0;
      return 'jump';
    }

    if (!turkey.onGround) {
      // Holding jump floats a little longer; letting go cuts the jump short.
      const gravity = jumpHeld && turkey.vy < 0 ? MOVES.gravity * 0.62 : MOVES.gravity;
      turkey.vy += gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= RUN.groundY - turkey.height) {
        turkey.y = RUN.groundY - turkey.height;
        turkey.vy = 0;
        turkey.onGround = true;
        turkey.coyoteTimer = COYOTE_SECONDS;
        return 'land';
      }
    } else if (turkey.y < RUN.groundY - turkey.height - 1) {
      turkey.onGround = false;
      turkey.coyoteTimer = COYOTE_SECONDS;
    }
    return null;
  };

  turkey.bodyBox = () => {
    const height = turkey.sliding ? MOVES.slideHeight : turkey.height;
    return {
      x: turkey.x + 6,
      y: turkey.y + (turkey.height - height),
      width: turkey.width - 12,
      height,
    };
  };

  return turkey;
}

// Draw the turkey at its current pose: body, fanned tail, head with wattle,
// legs mid-stride, or tucked low while sliding. All vector shapes, no images.
export function drawTurkey(ctx, turkey) {
  const box = turkey.bodyBox();
  const cx = box.x + box.width / 2;
  const feetY = RUN.groundY;
  const bob = turkey.onGround && !turkey.sliding ? Math.sin(turkey.runCycle) * 2 : 0;
  const top = box.y + bob;

  ctx.save();
  ctx.translate(cx, top);

  if (turkey.sliding) {
    // Low and long: beak forward, tail up behind.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, 8, 30, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a0662f';
    ctx.beginPath();
    ctx.ellipse(-24, -2, 16, 12, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.moveTo(28, 4);
    ctx.lineTo(42, 9);
    ctx.lineTo(28, 13);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(20, 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Fanned tail: five feathers behind the body.
    for (let i = -2; i <= 2; i += 1) {
      const angle = i * 0.42 - Math.PI / 2;
      ctx.save();
      ctx.rotate(i * 0.28);
      ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#6e4423';
      ctx.beginPath();
      ctx.ellipse(-26, -18, 9, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c98f3d';
      ctx.beginPath();
      ctx.ellipse(-26, -30, 5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a0662f';
    ctx.beginPath();
    ctx.ellipse(2, -4, 19, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.ellipse(-4, -2, 13, 17, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(14, -46, 9, 26);
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.arc(20, -50, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle and eye.
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.moveTo(28, -53);
    ctx.lineTo(40, -49);
    ctx.lineTo(28, -45);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(26, -42, 3.5, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(23, -53, 2.4, 0, Math.PI * 2);
    ctx.fill();
    // Legs, alternating with the run cycle.
    const stride = Math.sin(turkey.runCycle) * 9;
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, 24);
    ctx.lineTo(-6 + stride, 34);
    ctx.moveTo(8, 24);
    ctx.lineTo(8 - stride, 34);
    ctx.stroke();
  }

  ctx.restore();
}
