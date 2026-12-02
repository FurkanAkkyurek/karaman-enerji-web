/* Minimal runtime for the Karaman Enerji design export */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = null; }
    setState(p) {
      const next = typeof p === 'function' ? p(this.state || {}) : p;
      this.state = Object.assign({}, this.state || {}, next);
      if (this.__render) this.__render();
    }
    forceUpdate() { if (this.__render) this.__render(); }
  }
  window.DCLogic = DCLogic;
  window.REG = window.REG || {};
  const SVGNS = 'http://www.w3.org/2000/svg';
  const EVENTS = ['click', 'mouseenter', 'mouseleave', 'mousemove', 'focus'];

  function get(scope, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
    return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
  }
  function interp(str, scope) {
    const whole = str.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/);
    if (whole) return get(scope, whole[1]);
    return str.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (m, p) => { const v = get(scope, p); return v == null ? '' : v; });
  }
  function kids(node, scope, svg) {
    let out = [];
    node.childNodes.forEach((c) => { out = out.concat(build(c, scope, svg)); });
    return out;
  }
  function build(node, scope, svg) {
    if (node.nodeType === 3) {
      const t = node.nodeValue;
      if (t.indexOf('{{') < 0) return [document.createTextNode(t)];
      const v = interp(t, scope);
      return [document.createTextNode(v == null ? '' : String(v))];
    }
    if (node.nodeType !== 1) return [];
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-if') {
      const expr = node.getAttribute('value') || '';
      if (!interp(expr, scope)) return [];
      const out = kids(node, scope, svg);
      out.forEach((n) => { if (n.nodeType === 1) n.setAttribute('data-scif', expr); });
      return out;
    }
    if (tag === 'sc-for') {
      const list = interp(node.getAttribute('list') || '', scope) || [];
      const as = node.getAttribute('as') || 'item';
      let out = [];
      list.forEach((it, i) => { const s = Object.create(scope); s[as] = it; s.$index = i; out = out.concat(kids(node, s, svg)); });
      return out;
    }
    if (tag === 'dc-import') {
      const holder = document.createElement('div');
      holder.setAttribute('data-import', node.getAttribute('name'));
      const props = {};
      for (const a of Array.from(node.attributes)) {
        if (a.name === 'name' || a.name.indexOf('hint-') === 0) continue;
        const key = a.name.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
        props[key] = a.value.indexOf('{{') >= 0 ? interp(a.value, scope) : a.value;
      }
      holder.__props = props;
      return [holder];
    }
    if (tag === 'helmet') return [];
    const isSvg = svg || tag === 'svg';
    const el = isSvg ? document.createElementNS(SVGNS, node.tagName) : document.createElement(tag);
    for (const a of Array.from(node.attributes)) {
      const name = a.name;
      if (name.indexOf('hint-') === 0) continue;
      if (name.indexOf('on') === 0 && a.value.indexOf('{{') >= 0) {
        const fn = interp(a.value, scope);
        if (typeof fn === 'function') el['on' + name.slice(2).toLowerCase()] = fn;
        continue;
      }
      let v = a.value;
      if (v.indexOf('{{') >= 0) { v = interp(v, scope); if (v == null || v === false) continue; v = String(v); }
      try { el.setAttribute(name === 'classname' ? 'class' : name, v); } catch (e) {}
    }
    kids(node, scope, isSvg && tag !== 'foreignobject').forEach((c) => el.appendChild(c));
    return [el];
  }
  function morph(oldN, newN) {
    if (oldN.nodeType !== newN.nodeType || oldN.nodeName !== newN.nodeName ||
        (oldN.nodeType === 1 && (oldN.getAttribute('data-scif') !== newN.getAttribute('data-scif') || oldN.hasAttribute('data-import')))) {
      if (oldN.nodeType === 1 && oldN.hasAttribute('data-import') && newN.nodeType === 1 && newN.getAttribute('data-import') === oldN.getAttribute('data-import')) return;
      oldN.replaceWith(newN); if (newN.nodeType === 1) mountImports(newN); return;
    }
    if (oldN.nodeType === 3) { if (oldN.nodeValue !== newN.nodeValue) oldN.nodeValue = newN.nodeValue; return; }
    for (const a of Array.from(oldN.attributes)) if (!newN.hasAttribute(a.name)) oldN.removeAttribute(a.name);
    for (const a of Array.from(newN.attributes)) if (oldN.getAttribute(a.name) !== a.value) oldN.setAttribute(a.name, a.value);
    EVENTS.forEach((e) => { oldN['on' + e] = newN['on' + e] || null; });
    const oc = Array.from(oldN.childNodes), nc = Array.from(newN.childNodes);
    for (let i = 0; i < nc.length; i++) { if (i < oc.length) morph(oc[i], nc[i]); else { oldN.appendChild(nc[i]); if (nc[i].nodeType === 1) mountImports(nc[i]); } }
    for (let i = nc.length; i < oc.length; i++) oc[i].remove();
  }
  function mountImports(root) {
    const list = root.matches && root.matches('[data-import]') ? [root] : Array.from(root.querySelectorAll ? root.querySelectorAll('[data-import]') : []);
    list.forEach((h) => { if (!h.__mounted) { h.__mounted = true; mount(h.getAttribute('data-import'), h, h.__props); } });
  }
  function mount(name, el, props) {
    const C = window.REG[name];
    const tpl = document.getElementById('tpl-' + name);
    if (!C || !tpl) return;
    const inst = new C(props || {});
    let first = true;
    inst.__render = () => {
      const vals = inst.renderVals ? inst.renderVals() : {};
      const wrap = document.createElement('div');
      Array.from(tpl.content.childNodes).forEach((n) => build(n, vals, false).forEach((x) => wrap.appendChild(x)));
      if (first) { el.replaceChildren(...Array.from(wrap.childNodes)); first = false; mountImports(el); }
      else {
        const oc = Array.from(el.childNodes), nc = Array.from(wrap.childNodes);
        for (let i = 0; i < nc.length; i++) { if (i < oc.length) morph(oc[i], nc[i]); else el.appendChild(nc[i]); }
        for (let i = nc.length; i < oc.length; i++) oc[i].remove();
      }
    };
    inst.__render();
    if (inst.componentDidMount) inst.componentDidMount();
  }
  window.dcMount = mount;
})();
