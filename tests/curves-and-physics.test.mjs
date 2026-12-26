import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { figures, gapScale, phaseScore } from '../lib/figures.mjs';

async function checkText(slug, ...values) {
  const page = await readFile(new URL('../content/' + slug + '.html', import.meta.url), 'utf8');
  for (const value of values) assert.ok(page.includes(value), slug + ': ' + value);
}

const curve = (x,y) => y*y+y - x**3+x;

test('The chord, tangent and reflection on 37.a1', async () => {
  for(const x of [-1,0,1]) for(const y of [0,-1]) assert.equal(curve(x,y),0);
  // The intersections on y = −x have x²(1−x)=0. The tangent counts twice.
  for(const x of [-2,-1,0,1,2]) assert.equal(curve(x,-x),x*x*(1-x));
  const reflect = y => -1-y;
  assert.deepEqual([reflect(0),reflect(-1)],[-1,0]);
  await checkText('birch-swinnerton-dyer','(-1,-1)','y=-x','(1,-1)','(1,0)','rank 1');
});

test('All pairs of remainders and the local factor at 5', async () => {
  const points = p => Array.from({length:p*p}, (_,i) => [Math.floor(i/p),i%p])
    .filter(([x,y]) => curve(x,y)%p === 0);
  assert.deepEqual(points(5), [[0,0],[0,4],[1,0],[1,4],[2,2],[4,0],[4,4]]);
  assert.deepEqual([0,1,2,3,4].map(y => (y*y+y)%5),[0,2,1,2,0]);
  assert.deepEqual([2,5,7].map(p => 1+points(p).length),[5,8,9]);
  assert.deepEqual([5,7].map(p => p-points(p).length),[-2,-1]);
  assert.equal((figures['prime-grid']().match(/class="fig-dot-accent"/g)||[]).length,7);
  const d=5**2;
  assert.equal(d*d*136,(d*d+2*d+5)*125);
  assert.deepEqual([1,2,3].map(m=>(m+1)/2),[1,1.5,2]);
  await checkText('elliptic-curve-zeros','6-8=-2','8-9=-1','125/136','(m+1)/2');
});

test('Compatible solutions for the Selmer curve, with x=y=1', async () => {
  let last=0;
  for (const [p,z,sum] of [[2,1,12],[4,1,12],[8,5,632],[16,13,10992],[32,29,121952]]) {
    assert.equal(7+5*z**3,sum);
    assert.equal(sum%p,0);
    assert.equal(z%(p/2),last);
    await checkText('tate-shafarevich','<td>'+p+'</td><td>'+z+'</td><td>'+sum.toLocaleString('en-US')+'</td>');
    last=z;
  }
  assert.equal(632,8*79);
});

test('Two projective lines and the three lines on the quintic', async () => {
  assert.equal(2*3%5,1);
  assert.equal(5*5%25,0);
  assert.equal(6**2,36);
  assert.equal(26**2,625+50+1);
  assert.equal(26**2,676);
  assert.equal((figures['divisor-grid']().match(/<circle /g)||[]).length,38); // 36 points and two marks at the intersection
  await checkText('tate-divisors','6=36','625+50+1=676');
  for(const [x,y,z,w,sum] of [[1,2,1,2,33],[2,3,3,2,275],[1,-1,3,-3,0],[1,0,1,0,1]]) {
    assert.equal(x**5+y**5,sum);
    assert.equal(z**5+w**5,sum);
    assert.equal((2*x)**5+(2*y)**5,32*sum);
  }
  await checkText('strong-bombieri-lang','33','275','2^5=32');
});

test('The score at the switch and the sign of the fourth-power term', async () => {
  for (const a of [9,10,11]) {
    assert.equal(phaseScore(a/10,0),0);
    assert.equal(Math.round(phaseScore(a/10,1)*10),a-10);
    // Multiply the score at x=k/100 and a/10 by 100^6.
    for (let k=1;k<100;k++) {
      const v=k*k*(a*100**4/10-2*k*k*100**2+k**4);
      assert.ok(v>Math.min(0,(a-10)*100**6/10));
      assert.ok(Math.abs(phaseScore(a/10,k/100)-v/100**6)<1e-14);
    }
  }
  assert.equal(64*phaseScore(1,.5),9);
  assert.equal(-148/100000/100,-0.0000148);
  await checkText('hawking-page-transition','9/64','-0.00148','-0.0000148');
});

test('Spinless gap slopes, with the exact formula from the paper', async () => {
  const L=12*Math.PI**2/(Math.PI**2+4*Math.log(1+Math.sqrt(2))**2);
  assert.equal(L.toFixed(4),'9.1266');
  assert.ok(Math.abs(gapScale-L)<1e-12);
  assert.deepEqual([8.503,L,9.1266,12].map(scale => Math.round(12000/scale)),[1411,1315,1315,1000]);
  await checkText('spinless-modular-bootstrap','8.503','9.1266','141.1','131.5','or 100');
});

test('The second derivative and a block matrix example', async () => {
  // Ascending powers of (z−1)(z+1)². Differentiate twice.
  const derive = a => a.slice(1).map((c,i)=>c*(i+1));
  const [b,a]=derive(derive([-1,-1,1,1]));
  assert.deepEqual([b,a],[2,6]);
  assert.equal(3*(a+b),4*a);
  await checkText('sendov-conjecture','6z+2','-1/3','4/3');
  const A=[[0,100],[0,0]];
  assert.deepEqual(A.map(row=>row.map((_,j)=>row[0]*A[0][j]+row[1]*A[1][j])),[[0,0],[0,0]]);
  assert.equal(2*A.length,4);
  await checkText('crouzeix-conjecture','four-by-four','A^2=0');
});
