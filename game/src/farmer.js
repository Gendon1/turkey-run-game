// The farmer: the threat that never stops coming. He runs in from the left
// edge, and the gap between him and the turkey is the game's real health bar.
// Every stumble lets him close in; every clean stretch lets the turkey pull
// away. When he is close he shouts, waves his pitchfork and the screen warns
// the player. When the gap closes entirely, the run is over.

import { FARMER, RUN } from './config.js';

export function createFarmer() {
  const farmer = {
    gap: FARMER.startGap,
    runCycle: 0,
    shouting: false,
    shoutTimer: 0,
  };

  farmer.reset = () => {
    farmer.gap = FARMER.startGap;
    farmer.runCycle = 0;
    farmer.shouting = false;
    farmer.shoutTimer = 0;
  };

  farmer.stumble = () => {
    farmer.gap = Math.max(0, farmer.gap - FARMER.stumbleGain);
    farmer.shouting = true;
    farmer.shoutTimer = 0.9;
  };

  farmer.recover = () => {
    farmer.gap = Math.min(FARMER.startGap + 60, farmer.gap + FARMER.recoverGain);
  };

  farmer.step = (dt, speed) => {
    farmer.runCycle += dt * 11;
    if (farmer.shoutTimer > 0) farmer.shoutTimer -= dt;
    if (farmer.shoutTimer <= 0) farmer.shouting = false;
    // He never quite keeps the turkey's pace; the gap is the player's doing.
    void speed;
  };

  farmer.caught = () => farmer.gap <= FARMER.catchGap;

  farmer.x = (turkeyX) => turkeyX - farmer.gap - 46;

  return farmer;
}

// Draw the farmer mid-chase: straw hat, red shirt, blue overalls, pitchfork
// raised, one boot forward. He is drawn at the x his gap puts him.
export function drawFarmer(ctx, farmer, turkeyX) {
  // The farmer is never fully off the left edge: even at a full gap his
  // pitchfork and hat brim peek in, so the player always feels pursued.
  const x = Math.max(farmer.x(turkeyX), -24);
  const feetY = RUN.groundY;
  const bob = Math.sin(farmer.runCycle) * 2;
  const stride = Math.sin(farmer.runCycle) * 10;

  ctx.save();
  ctx.translate(x, feetY + bob);

  // Legs.
  ctx.strokeStyle = '#2c4a7a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + stride, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - stride, 0);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-14, -62, 28, 30);
  ctx.fillStyle = '#2c4a7a';
  ctx.fillRect(-12, -44, 24, 14);
  // Arms: one pumping, one holding the pitchfork up.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-12, -56);
  ctx.lineTo(-22, -40 + stride * 0.4);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(12, -58);
  ctx.lineTo(26, -96);
  ctx.stroke();
  ctx.strokeStyle = '#b8b8b8';
  ctx.lineWidth = 2.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(26 + i * 6, -96);
    ctx.lineTo(26 + i * 7, -108);
    ctx.stroke();
  }
  // Head and straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -70, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -78, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -90, 22, 10);
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(4, -72, 2, 0, Math.PI * 2);
  ctx.fill();
  // Moustache.
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -64);
  ctx.lineTo(8, -64);
  ctx.stroke();

  ctx.restore();
}
