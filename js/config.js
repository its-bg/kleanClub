// KleanClub's WhatsApp number: country code and number, digits only, e.g. '919876543210'.
// While it is empty, WhatsApp asks the visitor to pick a contact and the preview note stays visible.
const WHATSAPP = '';

// Shows the message and points the send button at WhatsApp.
function showMessage(lines) {
  const text = lines.filter((line) => line !== false && line !== null).join('\n');
  document.getElementById('message').textContent = text;
  document.getElementById('send').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  document.getElementById('preview').hidden = Boolean(WHATSAPP);
}
