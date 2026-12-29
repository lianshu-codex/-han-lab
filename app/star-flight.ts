// Positions are in CSS pixels, velocities in px/s. Resolve impacts at the exact
// time of contact so even a skipped animation frame keeps the star above ground.
export function starFlight(x: number, y: number, vx: number, vy: number,
  radius: number, width: number, height: number, spin: number) {
  const floor = height - radius;
  const gravity = Math.max(1350, height * 1.85);
  const frames = [];
  let angle = spin * .1;
  let bounces = 0;
  const dt = 1 / 40;
  x = Math.min(width - radius, Math.max(radius, x));
  y = Math.min(floor, Math.max(radius, y));
  for (let i = 0; i <= 160; i++) {
    frames.push({ x, y, angle });
    if (bounces === 2) break;
    x += vx * dt;
    angle += spin * dt;
    if (x < radius || x > width - radius) {
      x = Math.max(radius, Math.min(x, width - radius));
      vx *= -.35;
      spin *= -.6;
    }
    if (y + vy * dt + gravity * dt * dt / 2 >= floor) {
      const speed = Math.sqrt(vy * vy + 2 * gravity * (floor - y));
      const remaining = dt - (speed - vy) / gravity;
      bounces++;
      // A 22% return speed gives a rebound of about 5% of the fall height.
      vy = bounces === 1 ? -speed * .22 : 0;
      vx *= .52;
      spin *= .4;
      y = floor;
      if (bounces === 1) {
        y += vy * remaining + gravity * remaining * remaining / 2;
        vy += gravity * remaining;
      }
    } else {
      y += vy * dt + gravity * dt * dt / 2;
      vy += gravity * dt;
      if (y < radius) {
        y = radius;
        vy = Math.abs(vy) * .15;
      }
    }
  }
  return { frames, duration: (frames.length - 1) * dt * 1000 };
}
