// Receives each order from the order form on pages/order.html.
// For now, it checks that no required box is empty, then shows a thank-you message.

const requiredBoxes = {
  name: 'Name',
  phone: 'Phone',
  email: 'Email',
  orderType: 'Order Type',
  size: 'Size or Quantity',
  pickupDate: 'Pickup Date',
  pickupTime: 'Pickup Time',
};

function showMessage(status, title, message, linkText, linkAddress) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | Rise and Shine Bakery</title>
  <link rel="stylesheet" href="/styles/site.css">
</head>
<body>
  <main class="message">
    <h1>${title}</h1>
    <p>${message}</p>
    <p><a class="button" href="${linkAddress}">${linkText}</a></p>
  </main>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export default async (request) => {
  if (request.method !== 'POST') {
    return new Response('Please use the order form.', { status: 405 });
  }

  const order = await request.formData();
  const emptyBoxes = [];

  for (const [box, label] of Object.entries(requiredBoxes)) {
    const answer = order.get(box);
    if (!answer || answer.trim() === '') emptyBoxes.push(label);
  }

  if (emptyBoxes.length > 0) {
    const message = `Please go back and fill in: ${emptyBoxes.join(', ')}.`;
    return showMessage(400, 'Almost There', message, 'Back to the Order Form', '/order.html');
  }

  const message = 'We have your order. We will call or email if we have a question. Pay when you pick up.';
  return showMessage(200, 'Thank You', message, 'Back to Home', '/index.html');
};
