// Everything the player sees: the autumn farm scrolling past, the hazards and
// treats, the turkey and the farmer, the HUD, and the title, pause and end
// screens. All art is drawn with canvas shapes — no image files — in one
// warm autumn palette, so the game reads at a glance even shrunk small.

import { FIELD, RUN, TRACK_LENGTH } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import {
  KIND_BEAM,
  KIND_CORN,
  KIND_FEATHER,
  KIND_FENCE,
  KIND_HAY,
  KIND_KNIFE,
  KIND_OVEN,
  KIND_PUMPKIN,
  PX_PER_METRE,
  isHazard,
} from './level.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

const INK = '#3a2415';
const CREAM = '#fff6e3';

// A deterministic sprinkle: the same world index always draws the same tuft.
function hash01(index) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.floor(FIELD.width * scale);
    canvas.height = Math.floor(FIELD.height * scale);
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;
  }
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  function drawSky(stage, time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, stage.sky);
    gradient.addColorStop(0.62, '#fbe3a1');
    gradient.addColorStop(1, '#e8b96a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Low autumn sun.
    ctx.fillStyle = '#fff2c4';
    ctx.beginPath();
    ctx.arc(830, 86, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 242, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(830, 86, 52, 0, Math.PI * 2);
    ctx.fill();

    // Clouds drifting with time.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
    for (let i = 0; i < 4; i += 1) {
      const x = (((i * 271 + time * 12) % 1100) - 70);
      const y = 52 + i * 26;
      ctx.beginPath();
      ctx.ellipse(x, y, 46, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 32, y + 5, 32, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHills(distance) {
    ctx.fillStyle = '#c98d4e';
    ctx.beginPath();
    ctx.moveTo(0, 400);
    for (let x = 0; x <= FIELD.width; x += 40) {
      const worldX = x + distance * 2;
      ctx.lineTo(x, 396 + Math.sin(worldX * 0.006) * 14);
    }
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.closePath();
    ctx.fill();

    // A line of autumn trees on the far hill.
    for (let i = 0; i < 14; i += 1) {
      const worldIndex = Math.floor((distance * 2) / 90) + i;
      const x = i * 90 - ((distance * 2) % 90);
      const treeHeight = 34 + hash01(worldIndex) * 26;
      const y = 392 + Math.sin((x + distance * 2) * 0.006) * 14;
      const hue = ['#b4552d', '#d9822b', '#8a6d2f'][Math.floor(hash01(worldIndex + 40) * 3)];
      ctx.fillStyle = '#6e4423';
      ctx.fillRect(x - 2, y - treeHeight * 0.4, 4, treeHeight * 0.4);
      ctx.fillStyle = hue;
      ctx.beginPath();
      ctx.arc(x, y - treeHeight * 0.55, treeHeight * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBackdrop(stageIndex, distance) {
    if (stageIndex === 0) {
      // The farmyard: a red barn and a windmill on the horizon.
      const barnX = 700 - ((distance * 3) % 1400);
      ctx.fillStyle = '#a63a2a';
      ctx.fillRect(barnX, 300, 150, 110);
      ctx.fillStyle = '#7e2a1e';
      ctx.beginPath();
      ctx.moveTo(barnX - 8, 302);
      ctx.lineTo(barnX + 75, 252);
      ctx.lineTo(barnX + 158, 302);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f7e8c8';
      ctx.fillRect(barnX + 58, 352, 34, 58);
      ctx.strokeStyle = '#7e2a1e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(barnX + 58, 380);
      ctx.lineTo(barnX + 92, 380);
      ctx.moveTo(barnX + 75, 352);
      ctx.lineTo(barnX + 75, 410);
      ctx.stroke();
    } else if (stageIndex === 1) {
      // Inside the barn: a warm plank wall behind everything, big beams
      // across the top, and glowing lanterns hanging down.
      ctx.fillStyle = '#a4713f';
      ctx.fillRect(0, 0, FIELD.width, 400);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      for (let x = 0; x < FIELD.width; x += 64) {
        ctx.fillRect(x, 0, 3, 400);
      }
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(0, 0, FIELD.width, 26);
      ctx.fillStyle = '#7a4a21';
      for (let i = 0; i < 6; i += 1) {
        const x = i * 190 - ((distance * 3) % 190);
        ctx.fillRect(x, 0, 18, 120);
      }
      // Stacked hay bales along the back wall.
      ctx.fillStyle = '#d9a441';
      for (let i = 0; i < 5; i += 1) {
        const x = i * 220 + 40 - ((distance * 3) % 220);
        ctx.beginPath();
        ctx.ellipse(x, 392, 46, 30, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd27a';
      for (let i = 0; i < 4; i += 1) {
        const x = i * 260 + 90 - ((distance * 3) % 260);
        ctx.beginPath();
        ctx.arc(x, 78, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8a6d3b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, 66);
        ctx.lineTo(x, 40);
        ctx.stroke();
      }
    } else {
      // The kitchen: the farmhouse wall, a window, and the oven's glow.
      ctx.fillStyle = '#8a5a34';
      ctx.fillRect(0, 0, FIELD.width, 250);
      ctx.fillStyle = '#f7e8c8';
      ctx.fillRect(90, 60, 130, 110);
      ctx.fillStyle = '#7ec8e3';
      ctx.fillRect(100, 70, 110, 90);
      ctx.strokeStyle = '#8a5a34';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(155, 70);
      ctx.lineTo(155, 160);
      ctx.moveTo(100, 115);
      ctx.lineTo(210, 115);
      ctx.stroke();
      ctx.fillStyle = '#e8a13c';
      ctx.beginPath();
      ctx.arc(720, 150, 60, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(232, 161, 60, 0.25)';
      ctx.beginPath();
      ctx.arc(720, 150, 90, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGround(stage, distance) {
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, RUN.groundY, FIELD.width, FIELD.height - RUN.groundY);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.fillRect(0, RUN.groundY, FIELD.width, 6);
    // Grass tufts and fallen leaves scrolling past.
    for (let i = 0; i < 26; i += 1) {
      const worldIndex = Math.floor(distance / 4) + i;
      const x = i * 44 - ((distance * PX_PER_METRE) % 44);
      const y = RUN.groundY + 12 + hash01(worldIndex) * 66;
      if (hash01(worldIndex + 7) > 0.55) {
        ctx.fillStyle = '#7a9a3d';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 4, y - 9);
        ctx.lineTo(x + 8, y);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = ['#d9822b', '#b4552d', '#e8c96a'][Math.floor(hash01(worldIndex + 3) * 3)];
        ctx.beginPath();
        ctx.ellipse(x, y, 6, 3, hash01(worldIndex) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawHazard(item, x, time) {
    const box = { x, y: item.y, width: item.width, height: item.height };
    ctx.save();
    if (item.kind === KIND_FENCE) {
      ctx.fillStyle = '#8a6d3b';
      ctx.fillRect(box.x + 4, box.y + 8, 6, box.height - 8);
      ctx.fillRect(box.x + box.width - 10, box.y + 8, 6, box.height - 8);
      ctx.fillRect(box.x, box.y + 12, box.width, 8);
      ctx.fillRect(box.x, box.y + 32, box.width, 8);
      ctx.fillStyle = '#6e5530';
      ctx.fillRect(box.x, box.y + 12, box.width, 3);
    } else if (item.kind === KIND_HAY) {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 2, box.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a67c2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 3, box.height / 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#e8c96a';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(box.x + box.width / 2 + i * 8, box.y + 6);
        ctx.lineTo(box.x + box.width / 2 + i * 10, box.y + box.height - 6);
        ctx.stroke();
      }
    } else if (item.kind === KIND_PUMPKIN) {
      ctx.fillStyle = '#d96a1e';
      ctx.beginPath();
      ctx.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 2, box.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a64d12';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 2 - 8, box.height / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#5d8a2a';
      ctx.fillRect(box.x + box.width / 2 - 3, box.y - 6, 6, 10);
    } else if (item.kind === KIND_BEAM) {
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(box.x, box.y, box.width, box.height);
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(box.x, box.y, box.width, 8);
      ctx.fillStyle = '#3a2415';
      ctx.fillRect(box.x + 2, box.y + box.height - 4, 6, RUN.groundY - (box.y + box.height) + 4);
      ctx.fillRect(box.x + box.width - 8, box.y + box.height - 4, 6, RUN.groundY - (box.y + box.height) + 4);
      ctx.fillStyle = '#3a2415';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DUCK!', box.x + box.width / 2, box.y - 8);
    } else if (item.kind === KIND_OVEN) {
      // The oven itself: black iron, a glowing door, a chimney, flames.
      ctx.fillStyle = '#2b2b2b';
      roundRect(ctx, box.x, box.y, box.width, box.height, 8);
      ctx.fill();
      ctx.fillStyle = '#1c1c1c';
      ctx.fillRect(box.x + box.width - 26, box.y - 26, 18, 30);
      const flicker = Math.sin(time * 14 + item.wobble) * 4;
      ctx.fillStyle = '#ff7a1e';
      ctx.beginPath();
      ctx.ellipse(box.x + box.width / 2, box.y + box.height - 18, 22 + flicker, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd27a';
      ctx.beginPath();
      ctx.ellipse(box.x + box.width / 2, box.y + box.height - 16, 12 + flicker * 0.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 3;
      ctx.strokeRect(box.x + 8, box.y + 10, box.width - 16, 26);
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', box.x + box.width / 2, box.y + 28);
    } else if (item.kind === KIND_KNIFE) {
      // A carving knife sailing through the air, blade first.
      const wobble = Math.sin(time * 6 + item.wobble) * 3;
      ctx.save();
      ctx.translate(box.x + box.width / 2, box.y + box.height / 2 + wobble);
      ctx.rotate(-0.12);
      ctx.fillStyle = '#d7dee8';
      ctx.beginPath();
      ctx.moveTo(-26, -6);
      ctx.lineTo(8, -7);
      ctx.lineTo(16, 0);
      ctx.lineTo(8, 7);
      ctx.lineTo(-26, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(-26, -7, 12, 14);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(-48, 0);
      ctx.moveTo(-40, -5);
      ctx.lineTo(-52, -5);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPickup(item, x, time) {
    const bob = Math.sin(time * 4 + item.wobble) * 4;
    const cx = x + item.width / 2;
    const cy = item.y + item.height / 2 + bob;
    ctx.save();
    if (item.kind === KIND_CORN) {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 9, 14, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a13c';
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.arc(cx + i * 5, cy - 4 + Math.abs(i) * 4, 2, 0, Math.PI * 2);
        ctx.arc(cx + i * 5, cy + 4 - Math.abs(i) * 2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#5d8a2a';
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy + 10);
      ctx.lineTo(cx - 12, cy + 18);
      ctx.lineTo(cx - 2, cy + 14);
      ctx.closePath();
      ctx.fill();
    } else if (item.kind === KIND_FEATHER) {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7, 15, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy + 12);
      ctx.lineTo(cx + 5, cy - 12);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 217, 77, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawItems(world) {
    for (const item of world.level.items) {
      if (!item.active) continue;
      const x = world.level.screenX(item, world.distance);
      if (x < -120 || x > FIELD.width + 120) continue;
      if (isHazard(item.kind)) drawHazard(item, x, world.time);
      else drawPickup(item, x, world.time);
    }
  }

  function drawHearts(lives) {
    for (let i = 0; i < 3; i += 1) {
      const x = 24 + i * 30;
      const y = 26;
      ctx.fillStyle = i < lives ? '#c0392b' : 'rgba(60, 30, 20, 0.35)';
      ctx.beginPath();
      ctx.moveTo(x, y + 6);
      ctx.bezierCurveTo(x - 9, y - 4, x - 4, y - 12, x, y - 5);
      ctx.bezierCurveTo(x + 4, y - 12, x + 9, y - 4, x, y + 6);
      ctx.fill();
    }
  }

  function drawHud(world, best) {
    ctx.fillStyle = 'rgba(58, 36, 21, 0.55)';
    roundRect(ctx, 12, 10, 300, 52, 10);
    ctx.fill();
    drawHearts(world.lives);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(world.score)}`, 110, 34);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = 'rgba(255, 246, 227, 0.85)';
    ctx.fillText(`BEST ${best}`, 110, 52);

    // Distance to the woods, top right.
    const remaining = Math.max(0, Math.ceil(TRACK_LENGTH - world.distance));
    ctx.fillStyle = 'rgba(58, 36, 21, 0.55)';
    roundRect(ctx, FIELD.width - 252, 10, 240, 52, 10);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${remaining} m to the woods`, FIELD.width - 24, 33);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = 'rgba(255, 246, 227, 0.85)';
    ctx.fillText(world.stage.name, FIELD.width - 24, 52);

    // Progress bar along the bottom.
    const progress = Math.min(1, world.distance / TRACK_LENGTH);
    ctx.fillStyle = 'rgba(58, 36, 21, 0.5)';
    ctx.fillRect(0, FIELD.height - 10, FIELD.width, 10);
    ctx.fillStyle = '#5d8a2a';
    ctx.fillRect(0, FIELD.height - 10, FIELD.width * progress, 10);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';

    // Farmer closing in: a red warning.
    if (world.farmer.gap < 80 && !world.over) {
      const pulse = 0.6 + Math.sin(world.time * 8) * 0.4;
      ctx.fillStyle = `rgba(192, 57, 43, ${pulse})`;
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('! THE FARMER IS RIGHT BEHIND YOU !', FIELD.width / 2, 104);
    }

    if (world.messageTimer > 0) {
      ctx.fillStyle = 'rgba(58, 36, 21, 0.75)';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(world.message, FIELD.width / 2, 160);
    }

    // Hit flash.
    if (world.flash > 0) {
      ctx.fillStyle = `rgba(192, 57, 43, ${Math.min(0.4, world.flash)})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
  }

  function drawTitle(world, best) {
    ctx.fillStyle = 'rgba(58, 36, 21, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('GOBBLE', FIELD.width / 2, 150);
    ctx.fillText('GETAWAY', FIELD.width / 2, 214);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('A turkey escape before Thanksgiving dinner', FIELD.width / 2, 252);
    ctx.fillStyle = CREAM;
    ctx.font = '17px sans-serif';
    ctx.fillText('SPACE / CLICK — jump      DOWN — slide under knives & beams', FIELD.width / 2, 300);
    ctx.fillText('Grab corn for points. Stumble and the farmer closes in.', FIELD.width / 2, 326);
    ctx.fillText('Reach the woods 1500 m away — and mind the oven.', FIELD.width / 2, 352);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 24px sans-serif';
    const blink = Math.sin(world.time * 4) > -0.2;
    if (blink) ctx.fillText('Press SPACE or click to run!', FIELD.width / 2, 404);
    if (best > 0) {
      ctx.fillStyle = CREAM;
      ctx.font = '16px sans-serif';
      ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 440);
    }
    ctx.font = '13px sans-serif';
    ctx.fillStyle = 'rgba(255, 246, 227, 0.7)';
    ctx.fillText('M — mute    P — pause', FIELD.width / 2, 472);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(58, 36, 21, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', FIELD.width / 2, 250);
    ctx.font = '18px sans-serif';
    ctx.fillText('Press P or SPACE to keep running', FIELD.width / 2, 292);
  }

  function drawEnd(world, best, escaped) {
    ctx.fillStyle = escaped ? 'rgba(40, 90, 40, 0.55)' : 'rgba(58, 36, 21, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    if (escaped) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 58px sans-serif';
      ctx.fillText('ESCAPED!', FIELD.width / 2, 150);
      ctx.fillStyle = CREAM;
      ctx.font = '20px sans-serif';
      ctx.fillText('The turkey made it to the woods. Thanksgiving is cancelled — for this bird.', FIELD.width / 2, 192);
    } else {
      ctx.fillStyle = '#ff8a7a';
      ctx.font = 'bold 58px sans-serif';
      ctx.fillText('CAUGHT!', FIELD.width / 2, 150);
      ctx.fillStyle = CREAM;
      ctx.font = '20px sans-serif';
      ctx.fillText('The farmer got his turkey. The oven was already warm…', FIELD.width / 2, 192);
    }
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`Score ${Math.floor(world.score)}    Distance ${Math.floor(world.distance)} m`, FIELD.width / 2, 252);
    ctx.font = '18px sans-serif';
    ctx.fillText(
      `Corn ${world.cornCollected}    Feathers ${world.feathersCollected}    Hazards cleared ${world.hazardsCleared}`,
      FIELD.width / 2,
      286,
    );
    if (Math.floor(world.score) >= best && Math.floor(world.score) > 0) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('New best score!', FIELD.width / 2, 322);
    }
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 22px sans-serif';
    const blink = Math.sin(world.time * 4) > -0.2;
    if (blink) ctx.fillText('Press SPACE or click to run again', FIELD.width / 2, 372);
  }

  function draw(world, screen, best) {
    ctx.save();
    const scale = canvas.width / FIELD.width;
    ctx.scale(scale, scale);
    const stageIndex = stageIndexOf(world);
    drawSky(world.stage, world.time);
    drawHills(world.distance);
    drawBackdrop(stageIndex, world.distance);
    drawGround(world.stage, world.distance);
    drawItems(world);
    drawTurkey(ctx, world.turkey);
    if (!world.over || world.caught) drawFarmer(ctx, world.farmer, world.turkey.x);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(world, best);
    if (screen === SCREEN_TITLE) drawTitle(world, best);
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_OVER) drawEnd(world, best, false);
    if (screen === SCREEN_ESCAPED) drawEnd(world, best, true);
    ctx.restore();
  }

  function stageIndexOf(world) {
    if (world.distance < 500) return 0;
    if (world.distance < 1000) return 1;
    return 2;
  }

  return { draw };
}
