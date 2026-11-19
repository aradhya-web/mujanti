/* Visit counts for mujanti.com, without cookies and without personal data (GoatCounter, run on our own server).
 * Off until ENDPOINT is set: with it empty this file does nothing, so the pages work the same before and after.
 * To turn on: run GoatCounter at stats.mujanti.com, set ENDPOINT below, and add one line to the Privacy Policy
 * (see README, "Visit counts").
 * Visitors who send "Do Not Track" are not counted.
 * MujantiTrack('name') records an event such as an enquiry being sent. It sends only the name, never what was typed.
 */
(function () {
  var ENDPOINT = ''; // for example 'https://stats.mujanti.com'
  window.MujantiTrack = function (name) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) {}
  };
  if (!ENDPOINT) return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  var s = document.createElement('script');
  s.async = true;
  s.src = ENDPOINT + '/count.js';
  s.setAttribute('data-goatcounter', ENDPOINT + '/count');
  document.head.appendChild(s);
})();
