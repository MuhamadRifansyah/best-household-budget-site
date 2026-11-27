// charts.js — hand-written SVG charts. No libraries, no network.
"use strict";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function money(n) {
  return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function money0(n) {
  return "$" + Math.round(Number(n)).toLocaleString("en-US");
}

// Donut chart: data = [{label, value, color}]. Returns SVG + legend.
function donutChart(opts) {
  var data = opts.data.filter(function (d) { return d.value > 0; });
  var total = data.reduce(function (s, d) { return s + d.value; }, 0);
  var r = 70, cx = 100, cy = 100, circ = 2 * Math.PI * r;
  var offset = 0;
  var rings = data.map(function (d) {
    var frac = d.value / total;
    var seg = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + d.color +
      '" stroke-width="34" stroke-dasharray="' + (frac * circ - 2).toFixed(1) + ' ' + (circ - frac * circ + 2).toFixed(1) +
      '" stroke-dashoffset="' + (-offset * circ).toFixed(1) + '" />';
    offset += frac;
    return seg;
  }).join("");
  var legend = data.map(function (d) {
    return '<div class="legend-row"><span class="swatch" style="background:' + d.color + '"></span>' +
      '<span>' + esc(d.label) + '</span><strong>' + money0(d.value) + ' · ' + Math.round(d.value / total * 100) + '%</strong></div>';
  }).join("");
  return '<div class="donut-wrap"><svg viewBox="0 0 200 200" role="img" aria-label="Spending by category donut chart">' +
    '<circle cx="100" cy="100" r="70" fill="none" stroke="#e2e8f0" stroke-width="34" />' + rings +
    '<text x="100" y="95" text-anchor="middle" font-size="20" font-weight="700" fill="#0f2a43">' + money0(total) + '</text>' +
    '<text x="100" y="118" text-anchor="middle" font-size="12" fill="#475569">spent in Nov</text></svg>' +
    '<div class="legend">' + legend + '</div></div>';
}

// Horizontal bar chart: data = [{label, value, color?}]. Returns SVG.
function hbarChart(opts) {
  var data = opts.data.slice().sort(function (a, b) { return b.value - a.value; });
  var max = Math.max.apply(null, data.map(function (d) { return d.value; }));
  var W = 640, rowH = 34, labelW = 150, barMax = 380, valueW = 80;
  var H = data.length * rowH + 10;
  var rows = data.map(function (d, i) {
    var y = 10 + i * rowH;
    var bw = Math.max(2, d.value / max * barMax);
    return '<text x="0" y="' + (y + 15) + '" font-size="13" fill="#1e293b">' + esc(d.label) + '</text>' +
      '<rect x="' + labelW + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="20" rx="4" fill="' + (d.color || "#0f4c81") + '" />' +
      '<text x="' + (labelW + bw + 8) + '" y="' + (y + 15) + '" font-size="13" font-weight="600" fill="#0f2a43">' + money0(d.value) + '</text>';
  }).join("");
  return '<svg viewBox="0 0 ' + (labelW + barMax + valueW) + ' ' + H + '" role="img" aria-label="Horizontal bar chart">' + rows + '</svg>';
}

// Grouped bar chart: two series per month (income vs spending).
function groupedBarChart(opts) {
  var data = opts.data;
  var max = Math.max.apply(null, data.map(function (d) { return Math.max(d.income, d.spending); }));
  var W = 640, H = 260, padL = 46, padB = 28, padT = 14;
  var plotW = W - padL - 10, plotH = H - padT - padB;
  var n = data.length, slot = plotW / n, bw = Math.min(34, slot / 3);
  var y = function (v) { return padT + plotH - (v / max) * plotH; };
  var grid = [0, 0.25, 0.5, 0.75, 1].map(function (f) {
    var gy = padT + plotH - f * plotH;
    return '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - 10) + '" y2="' + gy.toFixed(1) + '" stroke="#e2e8f0" />' +
      '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" font-size="11" text-anchor="end" fill="#64748b">$' + Math.round(f * max / 1000 * 10) / 10 + 'k</text>';
  }).join("");
  var bars = data.map(function (d, i) {
    var x0 = padL + i * slot + (slot - 2 * bw - 6) / 2;
    return '<rect x="' + x0.toFixed(1) + '" y="' + y(d.income).toFixed(1) + '" width="' + bw + '" height="' + (padT + plotH - y(d.income)).toFixed(1) + '" rx="3" fill="#15803d"><title>Income ' + esc(d.month) + ': ' + money0(d.income) + '</title></rect>' +
      '<rect x="' + (x0 + bw + 6).toFixed(1) + '" y="' + y(d.spending).toFixed(1) + '" width="' + bw + '" height="' + (padT + plotH - y(d.spending)).toFixed(1) + '" rx="3" fill="#0f4c81"><title>Spending ' + esc(d.month) + ': ' + money0(d.spending) + '</title></rect>' +
      '<text x="' + (padL + i * slot + slot / 2).toFixed(1) + '" y="' + (H - 8) + '" font-size="12" text-anchor="middle" fill="#475569">' + esc(d.month) + '</text>';
  }).join("");
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Monthly income versus spending bar chart">' + grid + bars + '</svg>' +
    '<p class="sub"><span class="swatch" style="background:#15803d"></span> Income &nbsp;&nbsp; <span class="swatch" style="background:#0f4c81"></span> Spending</p>';
}

// Line chart of savings per month (income minus spending).
function savingsLineChart(opts) {
  var data = opts.data.map(function (d) { return { label: d.month, value: d.income - d.spending }; });
  var max = Math.max.apply(null, data.map(function (d) { return d.value; }));
  var min = Math.min.apply(null, data.map(function (d) { return d.value; }));
  var W = 640, H = 220, padL = 46, padB = 28, padT = 16;
  var plotW = W - padL - 10, plotH = H - padT - padB;
  var lo = Math.min(0, min * 0.9), hi = max * 1.1;
  var x = function (i) { return padL + (i / (data.length - 1)) * plotW; };
  var y = function (v) { return padT + plotH - ((v - lo) / (hi - lo)) * plotH; };
  var grid = [0, 0.5, 1].map(function (f) {
    var v = lo + f * (hi - lo), gy = y(v);
    return '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - 10) + '" y2="' + gy.toFixed(1) + '" stroke="#e2e8f0" />' +
      '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" font-size="11" text-anchor="end" fill="#64748b">$' + Math.round(v).toLocaleString("en-US") + '</text>';
  }).join("");
  var pts = data.map(function (d, i) { return x(i).toFixed(1) + "," + y(d.value).toFixed(1); }).join(" ");
  var dots = data.map(function (d, i) {
    return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(d.value).toFixed(1) + '" r="4.5" fill="#b45309" stroke="#fff" stroke-width="1.5"><title>' + esc(d.label) + ': saved ' + money0(d.value) + '</title></circle>' +
      '<text x="' + x(i).toFixed(1) + '" y="' + (y(d.value) - 10).toFixed(1) + '" font-size="12" font-weight="600" text-anchor="middle" fill="#0f2a43">' + money0(d.value) + '</text>' +
      '<text x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" font-size="12" text-anchor="middle" fill="#475569">' + esc(d.label) + '</text>';
  }).join("");
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Monthly savings line chart"><polyline points="' + pts + '" fill="none" stroke="#b45309" stroke-width="2.5" />' + grid + dots + '</svg>';
}
