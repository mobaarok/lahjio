// The Lahjio certificate of completion for a passed final exam: an image the
// learner saves and shares. Drawn on a canvas in the browser, nothing uploaded.
// Wording rule (GUIDELINE.md): "CEFR-aligned course", never "CEFR certified";
// it is not an official exam result.

const W = 1600;
const H = 1100;

// title: e.g. "Level A1 complete" or "Fast track complete"
export function drawCertificate({ name, title, score, date }) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  const sans = '"Inter Variable", "Hind Siliguri", system-ui, sans-serif';
  const display = '"Bricolage Grotesque Variable", "Hind Siliguri", system-ui, sans-serif';

  // Paper, a midnight frame and a lime band
  c.fillStyle = "#13102B";
  c.fillRect(0, 0, W, H);
  c.fillStyle = "#F6F4EF";
  c.beginPath();
  c.roundRect(40, 40, W - 80, H - 80, 48);
  c.fill();
  c.fillStyle = "#C8F26D";
  c.fillRect(40, 220, W - 80, 14);

  c.textAlign = "center";
  c.fillStyle = "#13102B";
  c.font = `800 72px ${display}`;
  c.fillText("lahjio.", W / 2, 160);
  c.fillStyle = "#5145E5";
  c.font = `700 34px ${sans}`;
  c.fillText("Lahjio Spoken English", W / 2, 320);

  c.fillStyle = "#13102B";
  c.font = `800 84px ${display}`;
  c.fillText("Certificate of completion", W / 2, 440);

  c.fillStyle = "#514D57";
  c.font = `400 36px ${sans}`;
  c.fillText("This is to certify that", W / 2, 540);

  c.fillStyle = "#13102B";
  c.font = `800 76px ${display}`;
  c.fillText(name, W / 2, 650, W - 240);

  c.fillStyle = "#5145E5";
  c.font = `800 56px ${display}`;
  c.fillText(title, W / 2, 760);

  c.fillStyle = "#26242B";
  c.font = `600 36px ${sans}`;
  c.fillText(`Score ${score}%  ·  ${date}`, W / 2, 840);

  c.fillStyle = "#514D57";
  c.font = `400 26px ${sans}`;
  c.fillText("A CEFR-aligned course by Lahjio (lahjio.com). This is not an official exam result.", W / 2, 960);

  return canvas;
}

// Saves the certificate as a PNG file
export function downloadCertificate(details, fileName) {
  const canvas = drawCertificate(details);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = fileName;
  link.click();
}
