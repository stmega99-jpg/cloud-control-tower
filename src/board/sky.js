// Static sky shared by the initials screen and the spectator's score panel.
export function drawSky(g, width, height) {
  const sky = g.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#12348b');
  sky.addColorStop(0.65, '#2063dc');
  sky.addColorStop(1, '#59ceff');
  g.fillStyle = sky;
  g.fillRect(0, 0, width, height);

  g.fillStyle = '#ffffff80';
  for (let i = 1; i <= width / 16; i++) {
    const x = (i * 433) % width;
    const y = (i * i * 71) % height;
    const size = i % 6 ? 2 : 7;
    g.fillRect(x - size, y, size * 2, 2);
    g.fillRect(x - 1, y - size, 2, size * 2);
  }

  // Overlapping banks of round clouds along the horizon.
  for (const [level, color] of [[0.94, '#ffffff32'], [1.06, '#ffffff55']]) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i <= 20; i++) {
      const x = width * i / 20;
      const radius = width * (0.055 + 0.018 * Math.sin(i * 15 + level * 21));
      const y = height * (level + 0.22 * Math.sin(i * Math.PI / 20));
      g.moveTo(x + radius, y);
      g.arc(x, y, radius, 0, 2 * Math.PI);
    }
    g.fill();
  }
}
