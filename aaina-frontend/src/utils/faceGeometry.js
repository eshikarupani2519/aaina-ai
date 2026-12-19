export function computeHeadAngles(landmarks) {
  if (!landmarks || !landmarks.positions || landmarks.positions.length < 68) {
    return { yaw: null, pitch: null, roll: null };
  }

  const p = landmarks.positions;

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const leftEye = { x: (p[36].x + p[39].x) / 2, y: (p[36].y + p[39].y) / 2 };
  const rightEye = { x: (p[42].x + p[45].x) / 2, y: (p[42].y + p[45].y) / 2 };
  const noseTip = p[30];
  const chin = p[8];
  const forehead = p[27];

  const rollRad = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
  const roll = (rollRad * 180) / Math.PI;

  const eyeMid = { x: (leftEye.x + rightEye.x) / 2, y: (leftEye.y + rightEye.y) / 2 };
  const interocular = Math.max(dist(leftEye, rightEye), 1e-6);

  const yawOffset = (noseTip.x - eyeMid.x) / interocular;
  const yaw = Math.round(Math.max(-90, Math.min(90, yawOffset * 180)) * 10) / 10;

  const faceHeight = Math.max(dist(forehead, chin), 1e-6);
  const pitchOffset = (noseTip.y - eyeMid.y) / faceHeight - 0.35;
  const pitch = Math.round(Math.max(-90, Math.min(90, pitchOffset * 180)) * 10) / 10;

  return { yaw, pitch, roll: Math.round(roll * 10) / 10 };
}

export function formatAngle(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${value > 0 ? "+" : ""}${value}°`;
}
