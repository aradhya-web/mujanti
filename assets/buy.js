/* Buying a digital product from mujanti.com. Plain JavaScript, no libraries.
   The price, the payment and the unlocking are all decided by the server (api.mujanti.com); this file only
   shows what the server says and sends the buyer to Razorpay. If the server cannot be reached nothing here
   shows, and the page still tells the buyer to write to ashok@mujanti.com. */
(function () {
  var API = 'https://api.mujanti.com';

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function rupees(paise) {
    var r = Math.round(paise / 100);
    return '₹' + r.toLocaleString('en-IN');
  }
  function post(path, body) {
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (j) { return { ok: res.ok, status: res.status, body: j }; }); });
  }

  /* ---- the shop on pricing.html ---- */
  function initShop(root) {
    if (!root) return;
    fetch(API + '/api/public/products').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.payments || !d.products || !d.products.length) return;
      root.hidden = false;
      var list = root.querySelector('[data-list]');
      var form = root.querySelector('form');
      var chosen = null;
      var msg = root.querySelector('[data-msg]');
      d.products.forEach(function (p) {
        var row = el('div', { 'class': 'shop-item' });
        var text = el('div');
        text.appendChild(el('strong', {}, p.title));
        if (p.blurb) text.appendChild(el('div', { 'class': 'shop-blurb' }, p.blurb));
        row.appendChild(text);
        var buy = el('button', { type: 'button', 'class': 'shop-buy' }, 'Buy ' + rupees(p.price_paise));
        buy.addEventListener('click', function () {
          chosen = p;
          form.hidden = false;
          form.querySelector('[data-chosen]').textContent = p.title + ' · ' + rupees(p.price_paise);
          form.querySelector('[name=name]').focus();
          msg.textContent = '';
        });
        row.appendChild(buy);
        list.appendChild(row);
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!chosen) return;
        var f = form.elements;
        if (!f.state.value) { msg.textContent = 'Please choose your State or Union Territory.'; f.state.focus(); return; }
        var go = form.querySelector('button[type=submit]');
        go.disabled = true;
        msg.textContent = 'Opening the payment page…';
        post('/api/public/checkout', {
          product: chosen.slug, name: form.name.value, email: form.email.value, phone: form.phone.value,
          state: f.state.value, organisation: f.organisation.value.trim(), gstin: f.gstin.value.replace(/\s+/g, '').toUpperCase()
        }).then(function (r) {
          if (r.ok && r.body.payment_url) { window.location.href = r.body.payment_url; return; }
          msg.textContent = (r.body && r.body.error) || 'We could not open the payment page. Please try again, or write to ashok@mujanti.com.';
          go.disabled = false;
        }).catch(function () {
          msg.textContent = 'We could not reach the server. Please try again, or write to ashok@mujanti.com.';
          go.disabled = false;
        });
      });
    }).catch(function () { /* the server is away: the table above still stands */ });
  }

  /* ---- thanks.html: back from Razorpay ---- */
  function showDownload(root, out) {
    var box = root.querySelector('[data-result]');
    box.textContent = '';
    box.appendChild(el('h2', { 'class': 'shop-done' }, 'Payment received'));
    if (out.amount_paise) {
      /* Laid out like a printed receipt: labels in bold over their values, two columns, a total under a rule. */
      var rc = el('div', { 'class': 'shop-receipt' });
      function field(parent, label, value) {
        if (!value) return;
        var f = el('div', { 'class': 'rc-field' });
        f.appendChild(el('div', { 'class': 'rc-label' }, label));
        f.appendChild(el('div', { 'class': 'rc-value' }, value));
        parent.appendChild(f);
      }
      var left = el('div'), right = el('div');
      field(left, 'Receipt number', out.receipt_no);
      field(left, 'Paid on', out.paid_at ? new Date(out.paid_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '');
      field(left, 'Payment ID', out.reference);
      field(right, 'Sold by', 'Mujanti Services Pvt. Ltd.');
      field(right, 'Questions', 'ashok@mujanti.com');
      rc.appendChild(left); rc.appendChild(right);
      var line = el('div', { 'class': 'rc-line' });
      line.appendChild(el('span', {}, out.title));
      line.appendChild(el('span', {}, rupees(out.amount_paise)));
      var total = el('div', { 'class': 'rc-line rc-total' });
      total.appendChild(el('span', {}, 'Total paid'));
      total.appendChild(el('span', {}, rupees(out.amount_paise)));
      rc.appendChild(line); rc.appendChild(total);
      box.appendChild(rc);
    }
    box.appendChild(el('a', { 'class': 'shop-buy', href: API + out.download_path }, 'Download ' + out.title));
    var when = new Date(out.expires_at);
    box.appendChild(el('p', { 'class': 'shop-small' }, 'You can use this link ' + out.downloads + ' times, until ' + when.toLocaleString('en-IN') + '.'));
    if (out.access_code) {
      var c = el('div', { 'class': 'shop-code' });
      c.appendChild(el('div', {}, 'Your access code. Save it now. We show it only once.'));
      c.appendChild(el('strong', { 'class': 'shop-code-value' }, out.access_code));
      c.appendChild(el('div', { 'class': 'shop-small' }, 'If your link stops working, enter this code and your email in the form below to get a new link.'));
      box.appendChild(c);
    }
    box.appendChild(el('p', { 'class': 'shop-small' }, 'Razorpay emails you a receipt for this payment. If it has not arrived after a few minutes, check your spam folder. If you write to us, give the payment ID shown above.'));
    var next = el('p', { 'class': 'shop-next' });
    next.appendChild(el('a', { href: 'pricing.html' }, 'See other products'));
    next.appendChild(document.createTextNode('  ·  '));
    next.appendChild(el('a', { href: 'index.html' }, 'Back to Mujanti'));
    box.appendChild(next);
  }

  function initThanks(root) {
    if (!root) return;
    var q = new URLSearchParams(window.location.search);
    var status = root.querySelector('[data-status]');
    var body = {
      payment_link_id: q.get('razorpay_payment_link_id') || '', payment_link_reference_id: q.get('razorpay_payment_link_reference_id') || '',
      payment_link_status: q.get('razorpay_payment_link_status') || '', payment_id: q.get('razorpay_payment_id') || '', signature: q.get('razorpay_signature') || ''
    };
    var tries = 0;
    function attempt() {
      post('/api/public/checkout/complete', body).then(function (r) {
        var b = r.body || {};
        if (r.ok && b.status === 'paid') { status.textContent = ''; showDownload(root, b); return; }
        if (r.ok && b.status === 'pending' && tries++ < 8) { status.textContent = 'Confirming your payment with the bank…'; setTimeout(attempt, 5000); return; }
        if (r.ok && b.status === 'pending') { status.textContent = b.note || 'We are still confirming your payment. If you were charged, write to ashok@mujanti.com and we will send the file within 4 hours.'; return; }
        if (r.ok && b.status === 'not_paid') { status.textContent = 'The payment was not completed, so nothing was charged. You can try again from the Pricing page.'; return; }
        status.textContent = b.error || 'We could not confirm your payment. If you were charged, write to ashok@mujanti.com and we will send the file within 4 hours.';
      }).catch(function () { status.textContent = 'We could not reach the server. Please refresh this page in a minute. Do not pay again.'; });
    }
    if (body.signature) attempt();
    else status.textContent = 'Lost your download? Use your email and access code below.';

    var form = root.querySelector('form[data-again]');
    var msg = root.querySelector('[data-again-msg]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.textContent = 'Checking…';
      post('/api/public/redownload', { email: form.email.value, code: form.code.value }).then(function (r) {
        if (r.ok && r.body.download_path) { msg.textContent = ''; showDownload(root, r.body); return; }
        msg.textContent = (r.body && r.body.error) || 'We could not get a new link. Please check your email and code, and try again.';
      }).catch(function () { msg.textContent = 'We could not reach the server. Please try again in a minute.'; });
    });
  }

  window.MujantiBuy = { initShop: initShop, initThanks: initThanks };
})();
