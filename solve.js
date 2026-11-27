// Candidate implementation for makefun-diff/1. No external dependencies.
function linesOf(s) {
  if (s.length === 0) return [];
  const out = []; let p = 0;
  for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) === 10) { out.push(s.slice(p, i + 1)); p = i + 1; }
  if (p < s.length) out.push(s.slice(p));
  return out;
}

function myers(a, b, alo, ahi, blo, bhi) {
  const n = ahi - alo, m = bhi - blo, max = n + m;
  if (!n) return Array(m).fill(1);
  if (!m) return Array(n).fill(-1);
  const off = max + 1, trace = [], v = new Int32Array(2 * max + 3);
  for (let i = 0; i < v.length; i++) v[i] = -1;
  v[off + 1] = 0;
  let done = 0;
  outer: for (let d = 0; d <= max; d++) {
    const snap = new Int32Array(d);
    for (let i=0,k=-d+1;i<d;i++,k+=2) snap[i]=v[off+k];
    trace.push(snap);
    for (let k = -d; k <= d; k += 2) {
      let x;
      // On ties prefer deletion (old-side advance), as specified.
      if (k === -d || (k !== d && v[off + k - 1] + 1 < v[off + k + 1])) x = v[off + k + 1];
      else x = v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[alo + x] === b[blo + y]) { x++; y++; }
      v[off + k] = x;
      if (x >= n && y >= m) { done = d; break outer; }
    }
  }
  const rev = [];
  let x = n, y = m;
  for (let d = done; d > 0; d--) {
    const vv = trace[d], shift=d-1;
    const k = x - y;
    let pk;
    if (k === -d || (k !== d && vv[(k-1+shift)/2] + 1 < vv[(k+1+shift)/2])) pk = k + 1; else pk = k - 1;
    const px = vv[(pk+shift)/2], py = px - pk;
    while (x > px && y > py) { rev.push(0); x--; y--; }
    if (x === px) { rev.push(1); y--; } else { rev.push(-1); x--; }
  }
  while (x > 0 && y > 0) { rev.push(0); x--; y--; }
  while (x-- > 0) rev.push(-1);
  while (y-- > 0) rev.push(1);
  return rev.reverse();
}

function renderLine(mark, s) {
  if (s.endsWith('\n')) return mark + s.slice(0, -1);
  return mark + s + '\n%';
}

function makePatch(oldText, newText) {
  if (oldText === newText) { const n=linesOf(oldText).length; return `makefun-diff/1 old=${n} new=${n} hunks=0 deleted=0 inserted=0\n`; }
  const a = linesOf(oldText), b = linesOf(newText);
  let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let as = a.length, bs = b.length;
  while (as > p && bs > p && a[as - 1] === b[bs - 1]) { as--; bs--; }
  const mid = myers(a, b, p, as, p, bs);
  const ops = []; let x = 0, y = 0;
  for (const t of mid) { if (t === 0) ops.push({t:0, a:a[p+x++], b:b[p+y++]}); else if (t < 0) ops.push({t:-1, a:a[p+x++]}); else ops.push({t:1, b:b[p+y++]}); }
  if (p) { const pref = []; for (let i=0;i<p;i++) pref.push({t:0,a:a[i],b:b[i]}); ops.unshift(...pref); }
  if (as < a.length) { for (let i=as;i<a.length;i++) ops.push({t:0,a:a[i],b:b[i]}); }

  const runs = []; let i=0;
  while (i < ops.length) {
    if (ops[i].t===0) { i++; continue; }
    const st=i; while(i<ops.length&&ops[i].t!==0)i++;
    const edits=ops.slice(st,i); let at=st;
    for (const o of edits) if (o.t<0) ops[at++]=o;
    for (const o of edits) if (o.t>0) ops[at++]=o;
    runs.push([st,i]);
  }
  const hs=[];
  // Merge based on the actual unchanged gap, not already-attached context.
  for (const [st,en] of runs) {
    const s=Math.max(0,st-3), e=Math.min(ops.length,en+3);
    if (hs.length && st - hs[hs.length-1][2].runEnd <= 6) {
      hs[hs.length-1][1]=e; hs[hs.length-1][2].runEnd=en;
    } else hs.push([s,e,{runEnd:en}]);
  }
  let del=0, ins=0; for (const o of ops) { if(o.t<0)del++; else if(o.t>0)ins++; }
  const out=[`makefun-diff/1 old=${a.length} new=${b.length} hunks=${hs.length} deleted=${del} inserted=${ins}`];
  let scanned=0, oi=0, ni=0;
  for (const h of hs) { const st=h[0], en=h[1];
    while(scanned<st){const t=ops[scanned++].t;if(t<=0)oi++;if(t>=0)ni++;}
    let ol=0,nl=0; for(let j=st;j<en;j++){if(ops[j].t<=0)ol++;if(ops[j].t>=0)nl++;}
    out.push(`@ ${oi+1} ${ol} ${ni+1} ${nl}`);
    for(let j=st;j<en;j++){const o=ops[j]; if(o.t===0)out.push(renderLine('=',o.a)); else if(o.t<0)out.push(renderLine('-',o.a)); else out.push(renderLine('+',o.b));}
    scanned=en; oi+=ol; ni+=nl;
  }
  return out.join('\n') + '\n';
}

export function run(input) {
  const oldText = input && typeof input === 'object' ? (input.old ?? '') : '';
  const newText = input && typeof input === 'object' ? (input.new ?? '') : '';
  return makePatch(String(oldText), String(newText));
}
export { makePatch };
