// Each family supplies a prompt, the exact answer, a method and optional distractors.
// All numerical variants use exact integer answers. Keep family order stable for replays.
window.TidalBank=(()=>{
const modules=['Mathematics 1','Mathematics 2','Physics','Chemistry','Biology'];
function variants(n){
 const a=n+2,b=n+3,k=2*n+5,p=2**a;
 return [
 [
 ['Ratios',`Red and blue beads are in the ratio 2 : 3. Adding ${a*7} red beads changes the ratio to 3 : 1. How many beads were there initially?`,5*a,`Write the initial counts as 2x and 3x. Then 2x + ${7*a} = 9x, so x = ${a}. The total was 5x.`,[2*a,3*a,7*a,9*a]],
 ['Area',`A square of side ${2*b} cm has its four corners cut off. Each cut removes a right triangle with both legs ${a} cm. What area remains, in cm²?`,4*b*b-2*a*a,`Subtract four triangles of area ${a}²/2 from ${2*b}².`,[4*b*b-a*a,4*b*b-4*a*a,4*b*b,2*a*a]],
 ['Averages',`The mean of ${a} numbers is ${3*b}. Removing one number reduces the mean by 2. Which number was removed?`,3*b+2*(a-1),`Subtract the new sum, ${a-1} × ${3*b-2}, from the original sum, ${a} × ${3*b}.`],
 ['Speed',`A ferry travels out at ${3*a} km/h and returns the same distance at ${6*a} km/h. Find its average speed in km/h over the whole trip. Ignore stops.`,4*a,`The outward leg takes twice as long. Weight the two speeds by 2 : 1 to get ${4*a} km/h.`,[3*a,4.5*a,5*a,6*a]],
 ['Percentages',`A price rises by 25% and is then reduced by 40%. It is now £${15*b}. What was the original price in pounds?`,20*b,`The combined factor is 1.25 × 0.6 = 0.75. Divide £${15*b} by 0.75.`,[12*b,18*b,24*b,25*b]],
 ['Similarity',`Two similar solid models have surface areas in the ratio 4 : 9. Their volumes differ by ${19*a} cm³. What is the larger volume in cm³?`,27*a,`Lengths scale as 2 : 3, so volumes scale as 8 : 27. The difference is 19 parts, each worth ${a}.`,[8*a,9*a,19*a,35*a]],
 ['Probability',`A box contains ${a} yellow and ${b} green balls. Two are drawn without replacement. How many unordered pairs have different colours?`,a*b,`Each of the ${a} yellow balls can pair with any of the ${b} green ones. Multiply the counts.`,[a*a,b*b,2*a*b,a+b]],
 ['Bounds',`A rectangle has length ${2*a} cm and width ${2*b} cm, each rounded to the nearest centimetre. What is the upper bound on its perimeter in cm?`,4*(a+b)+2,`Add half a centimetre to each dimension, then double their sum. The bound is approached from below.`]
 ],
 [
 ['Functions',`For f(x) = ${a}x − ${b}, the value of f(f(x)) is ${a*(2*a-b)-b}. Find x.`,2,`Undo the function twice. Add ${b} and divide by ${a} each time. The intermediate value is ${2*a-b}.`],
 ['Differentiation',`The line y = ${2*a}x + c touches y = x² + ${a*a+b} at one point. Find c.`,b,`The gradient 2x equals ${2*a} when x = ${a}. Subtract ${2*a} × ${a} from the curve height there.`],
 ['Logarithms',`For positive x, log₂(x) + log₂(x/${p}) = ${a+2}. Determine x.`,2*p,`Use log₂(${p}) = ${a}. Then 2 log₂(x) = ${2*a+2}, so x = 2 to the power ${b}.`,[p/2,p,4*p,8*p]],
 ['Trigonometry',`How many solutions of 2 sin² x = sin x lie in 0° ≤ x < ${360*a}°?`,4*a,`Factor as sin x (2 sin x − 1) = 0. Each full turn contributes 0°, 30°, 150° and 180° relative to its start. There are ${a} turns.`],
 ['Binomial expansion',`Find the coefficient of x² in (1 − ${a}x)⁴(1 + x).`,6*a*a-4*a,`The required terms contribute 6 × ${a}² and −4 × ${a}. Add them.`,[6*a*a,6*a*a+4*a,3*a*a,6*a*a-2*a]],
 ['Quadratics',`The roots of x² − ${k}x + ${a*b} = 0 are u and v. Find u² + v².`,a*a+b*b,`Use (u + v)² − 2uv = ${k}² − 2 × ${a*b}.`,[k*k,a*b,k*k-a*b,1]],
 ['Sequences',`A geometric progression has second term ${3*a} and fourth term ${27*a}. All terms are positive. Find the sum of its first four terms.`,40*a,`The ratio squared is 9, so the ratio is 3. The first term is ${a}. Multiply by 1 + 3 + 9 + 27.`,[13*a,36*a,39*a,41*a]],
 ['Graphs',`The line y = m passes through three distinct points of y = x³ − ${3*a*a}x. How many integer values can m take?`,4*a**3-1,`The derivative vanishes at ±${a}. Heights at the turns are ±${2*a**3}. Count integers strictly between them.`]
 ],
 [
 ['Electricity',`Resistors of ${3*a} Ω and ${6*a} Ω are connected in parallel, then in series with ${a} Ω. What is the total resistance in Ω?`,3*a,`The parallel pair has resistance (3 × 6)/(3 + 6) × ${a} = ${2*a} Ω. Add the series resistance.`,[a,2*a,9*a,10*a]],
 ['Energy',`A ${a} kg trolley slows from 10 m/s to 6 m/s on a level track. How much kinetic energy does it lose in joules?`,32*a,`Use the difference of the squared speeds. The loss is ½ × ${a} × (100 − 36) J.`,[8*a,18*a,50*a,64*a]],
 ['Waves',`A wave travels at ${12*b} m/s. Six complete wavelengths span ${3*b} m. What is the frequency in Hz?`,24,`The wavelength is ${3*b}/6 m. Divide the speed by that length.`,[2,4,12,72]],
 ['Momentum',`A ${a} kg trolley moving at 9 m/s catches up with a ${2*a} kg trolley moving at 3 m/s in the same direction. They stick together. With negligible external impulse, what is their speed in m/s?`,5,`Momentum before impact is ${9*a} + ${6*a} kg m/s. Divide by the combined mass of ${3*a} kg.`,[3,4,6,7]],
 ['Thermal physics',`A heater supplies ${10*b} kJ. Only 80% heats a 0.5 kg block whose specific heat capacity is 800 J/(kg K). Find the temperature rise in K.`,20*b,`Divide the useful energy, ${8000*b} J, by the heat capacity 0.5 × 800 J/K.`,[10*b,16*b,25*b,40*b]],
 ['Radioactivity',`A counter records ${80*p+20} counts/min including constant background of 20 counts/min. After ${a*3} hours the expected total is 100 counts/min. Find the half-life in hours.`,3,`Subtract background first. Activity falls by a factor of ${p}, or ${a} halvings in ${3*a} hours.`,[1,1.5,4,6]],
 ['Forces',`A lift of mass ${100*a} kg is moving down but slowing at 2 m/s². Take g = 10 m/s². Find the upward cable tension in newtons, ignoring drag.`,1200*a,`Acceleration is upwards. Tension minus weight equals mass × 2, so tension is ${100*a} × 12 N.`,[200*a,800*a,1000*a,1400*a]],
 ['Power',`A motor raises ${a*10} kg by 6 m in 4 s at steady speed. Efficiency is 75%. With g = 10 m/s², find input power in watts.`,200*a,`Output power is mgh/t = ${150*a} W. Divide by 0.75 for the input power.`,[100*a,150*a,300*a,600*a]]
 ],
 [
 ['Stoichiometry',`For 2H₂ + O₂ → 2H₂O, ${3*a} mol of hydrogen reacts with ${a} mol of oxygen until one runs out. How many moles of hydrogen remain?`,a,`Each mole of oxygen consumes two moles of hydrogen. Subtract ${2*a} from ${3*a}.`,[0,2*a,3*a,4*a]],
 ['Concentration',`A ${a} mol/L solution is diluted from 25 mL to 250 mL. How many millimoles of solute are in 40 mL of the diluted solution?`,4*a,`The new concentration is ${a}/10 mol/L, also ${a}/10 mmol/mL. Multiply by 40 mL.`,[a,2*a,10*a,40*a]],
 ['Isotopes',`An element has only two isotopes with masses ${2*k} and ${2*k+4}. Its mean atomic mass is ${2*k+1}. What percentage of atoms are the heavier isotope?`,25,`The average lies one quarter of the way from the lighter mass to the heavier mass. That is the heavier isotope’s fraction.`,[20,40,50,75]],
 ['Combustion',`A hydrocarbon has formula C${a}H${2*a+2}. How many moles of oxygen gas are needed to burn 2 mol completely to CO₂ and H₂O?`,3*a+1,`Balance carbon and hydrogen first. The products are ${2*a} mol CO₂ and ${2*a+2} mol H₂O, requiring ${6*a+2} mol oxygen atoms. Halve this for O₂.`],
 ['Yield',`CaCO₃ → CaO + CO₂. From ${100*a} g of pure carbonate, ${33*a} g of CO₂ is collected. Molar masses are 100 and 44 g/mol for CaCO₃ and CO₂. Find the percentage yield of CO₂.`,75,`One mole of carbonate yields one mole of gas. The theoretical mass is ${44*a} g. Divide the collected mass by this value and multiply by 100.`,[25,33,44,80]],
 ['Ions',`An ion has mass number ${4*k}, ${2*k+1} neutrons and charge 2−. How many electrons does it contain?`,2*k+1,`The proton number is ${4*k} − ${2*k+1} = ${2*k-1}. A 2− charge adds two electrons.`],
 ['Bond energies',`For H₂ + Cl₂ → 2HCl, use bond energies H–H = 436, Cl–Cl = 242 and H–Cl = 431 kJ/mol. How much energy in kJ is released when ${a} mol of H₂ reacts completely?`,184*a,`Forming bonds releases 862 kJ per mole of H₂, breaking them costs 678 kJ. Multiply the difference, 184 kJ, by ${a}.`,[92*a,368*a,678*a,862*a]],
 ['Gases',`At the same temperature and pressure, ${3*a} L of H₂ and ${2*a} L of N₂ react to completion until one runs out. For N₂ + 3H₂ → 2NH₃, what total volume in litres remains, with all substances gaseous at the initial conditions?`,3*a,`Equal gas volumes have equal mole counts at these conditions in the ideal gas model. All hydrogen reacts, leaving ${a} L N₂ and forming ${2*a} L NH₃.`,[a,2*a,4*a,5*a]]
 ],
 [
 ['Cell division',`A culture starts with ${b} cells and doubles every 20 minutes. After ${20*a} minutes, a quarter of the cells die. How many remain?`,3*b*p/4,`There are ${a} doublings, giving ${b*p} cells. Three quarters survive.`,[b*p/4,b*p/2,b*p,2*b*p]],
 ['Genetics',`Two heterozygous parents (Aa × Aa) have ${4*a} offspring in a model population. If A is completely dominant, how many offspring are expected to show the dominant phenotype?`,3*a,`AA, Aa and aA show the dominant trait. Only aa does not. Multiply the total by 3/4.`,[0,a,2*a,4*a]],
 ['Microscopy',`A cell appears ${2*a} mm wide at ×400 magnification. What is its actual width in micrometres?`,5*a,`Convert the image width to ${2000*a} µm, then divide by 400.`,[a,2*a,10*a,20*a]],
 ['Ecology',`A closed population is sampled. ${20*a} animals are marked and released. After thorough mixing, 8 of 40 recaptured animals are marked. Assuming equal catchability, what is the estimated population?`,100*a,`The marked proportion is estimated as 8/40 = 1/5. Multiply the number marked by five.`,[20*a,40*a,80*a,160*a]],
 ['Photosynthesis',`A plant releases a net ${3*a} mL of oxygen per hour in light and uses ${a} mL per hour in darkness. If respiration is constant, how much oxygen in mL does photosynthesis produce in 2 hours of light?`,8*a,`Gross production is net output plus respiration, or ${4*a} mL per hour. Multiply by two.`,[2*a,4*a,6*a,10*a]],
 ['DNA',`A double-stranded DNA sample contains ${10*a} base pairs, of which ${3*a} are A–T pairs. How many cytosine bases are present?`,7*a,`All remaining pairs are G–C. Each has one cytosine, so subtract ${3*a} from ${10*a}.`,[3*a,6*a,10*a,14*a]],
 ['Exchange surfaces',`A cube-shaped cell with side ${2*a} µm divides into eight identical cubes with no change in total volume. What is their combined surface area, in µm²?`,48*a*a,`Each smaller cube has side ${a} µm. Eight cubes each have six faces of area ${a*a} µm².`,[6*a*a,12*a*a,24*a*a,96*a*a]],
 ['Circulation',`An animal has a stroke volume of ${10*a} mL per beat and a heart rate of 75 beats per minute. How many litres of blood does one ventricle pump in 4 minutes?`,3*a,`Multiply stroke volume by 300 beats, then divide by 1000 to convert mL to litres.`,[a,2*a,4*a,6*a]]
 ]]}
function set(track,seed){
 let state=seed>>>0;
 const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/4294967296)};
 const shuffle=arr=>{for(let i=arr.length-1;i>0;i--){let j=rand(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};
 if(track==='tmua'){
 const used=new Set();
 return [1,2,1,2,1,2,1].map(p=>{
 const pool=ArenaDrills.bank.filter(q=>q.paper===p&&!used.has(q.family)&&q.family!=='drill-3'&&q.family!=='drill-7'&&q.family!=='drill-19'&&q.family!=='drill-22'&&Number(q.id.split('-').pop())<48);
 const q=pool[rand(pool.length)];used.add(q.family);
 return {...q,subject:'Paper '+p}
 })
 }
 const tracks=track==='mix'?shuffle([0,1,2,3,4,0,1]):track==='physical'?shuffle([0,1,2,0,1,2,rand(3)]):Array(7).fill(Number(track));
 const order=modules.map(()=>shuffle([0,1,2,3,4,5,6,7]));
 return tracks.map(m=>{
 const [topic,stem,x,reason,choices]=variants(rand(7))[m][order[m].pop()];
 const options=shuffle([x,...(choices||[x-2,x-1,x+1,x+2])].map(String));
 return {topic,subject:modules[m],stem,options,correct:options.indexOf(String(x)),solution:reason+' Answer: '+x+'.'}
 })
}
return {modules,set,variants}
})();
