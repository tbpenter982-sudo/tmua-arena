/* TMUA Arena original challenge questions. Not official exam items.
 * All questions use five choices and distinct families, with skill IDs matching
 * the Arena syllabus. Difficulty labels are editorial, not calibrated scores.
 */
window.ArenaChallenge=(()=>{
'use strict';
const R=String.raw,bank=[];
function q(p,id,topic,skill,difficulty,stem,answer,distractors,solution){
  const correct=(bank.length*3+Math.floor(bank.length/5)+1)%5;
  const options=distractors.slice();
  options.splice(correct,0,answer);
  bank.push({id:'arena-challenge-2026-'+id,paper:p,topic,family:'arena-challenge-2026-'+id,skill,skillId:skill,difficulty,stem,options,correct,solution,source:'TMUA Arena original · challenge collection (not official)',licence:'Original project content',syllabusVersion:'2026 (TMUA topic-level)',status:'published',reserved:false});
}
// PAPER 1 — application and cross-topic mathematical techniques.
q(1,'remainder-two','Algebra','25-0-13',4,
R`A polynomial $P(x)$ has remainder $2x+3$ when divided by $(x-1)(x+2)$ and remainder $5$ when divided by $x-4$. What is the remainder when $P(x)$ is divided by $(x-1)(x+2)(x-4)$?`,
R`$2x+3-\frac13(x-1)(x+2)$`,[R`$2x+3+\frac13(x-1)(x+2)$`,R`$2x+3-(x-1)(x+2)$`,R`$2x+3-\frac16(x-1)(x+2)$`,R`$5$ `],
R`The remainder must have degree at most two and equal $2x+3$ at $x=1,-2$. Thus it is $2x+3+k(x-1)(x+2)$. At $x=4$ it equals $11+18k=5$, so $k=-1/3$.`);
q(1,'rational-interval','Algebra','25-0-9',4,
R`How many integers $n$ satisfy $-2<\frac{n-3}{n+1}<1$?`,
`Infinitely many`,[R`$0$`,R`$1$`,R`$2$`,R`$3$`],
R`Write the fraction as $1-4/(n+1)$. The upper bound forces $n+1>0$. The lower bound then gives $4/(n+1)<3$, or $n>1/3$. Every positive integer works.`);
q(1,'nested-radical','Algebra','25-0-15',3,
R`For which real $x$ is $\sqrt{4-\sqrt{9-x^2}}$ defined?`,
R`$-3\le x\le3$`,[R`$-4\le x\le4$`,R`$-\sqrt5\le x\le\sqrt5$`,R`$x\le-3$ or $x\ge3$`,R`$-2\le x\le2$`],
R`The inner square root exists precisely on $[-3,3]$. On that interval its value lies in $[0,3]$, so $4-\sqrt{9-x^2}\ge1$ and the outer root imposes no further restriction.`);
q(1,'arithmetic-partial','Sequences','25-1-1',4,
R`An arithmetic progression has nonzero common difference. Its first $4$ terms sum to the same number as its first $10$ terms. For which positive integer $m$ is the sum of its first $m$ terms zero?`,
R`$14$`,[R`$6$`,R`$7$`,R`$10$`,R`$15$`],
R`Writing the partial sum as $S_n=\tfrac d2 n^2+(a-\tfrac d2)n$, the condition $S_{10}=S_4$ yields $a-\tfrac d2=-7d$. Hence $S_n=\tfrac d2 n(n-14)$, with positive zero $14$.`);
q(1,'alternating-geometric','Sequences','25-1-3',4,
R`A convergent geometric series with first term $a>0$ has sum $6$. If the sum of the absolute values of its terms is $24$, find the sum of its first three terms.`,
R`$\frac{912}{125}$`,[R`$\frac{588}{125}$`,R`$\frac{42}{5}$`,R`$\frac{144}{25}$`,R`$\frac{24}{5}$`],
R`The ratio $r$ is negative. Since $a/(1-r)=6$ and $a/(1+r)=24$, we obtain $r=-3/5$, $a=48/5$. The first three terms sum to $6(1-r^3)=6(1+27/125)=912/125$.`);
q(1,'binomial-neighbor','Sequences','25-1-7',4,
R`For a positive integer $n\ge3$, the coefficients of $x^2$ and $x^3$ in $(1+2x)^n$ are equal. What is $n$?`,
`No such integer`,[R`$3$`,R`$4$`,R`$5$`,R`$6$`],
R`The coefficient ratio is $2\binom n3/\binom n2=2(n-2)/3$. Equality would require $n=7/2$, not an integer.`);
q(1,'circle-chord-mid','Coordinate geometry','25-2-5',4,
R`The line $2x-y=1$ cuts the circle $x^2+y^2=9$ at two distinct points. What is the area of the triangle formed by these two points and the origin?`,
R`$\frac{2\sqrt{11}}5$`,[R`$\frac{4\sqrt{11}}5$`,R`$\frac{\sqrt{11}}5$`,R`$\frac{2\sqrt{11}}{\sqrt5}$`,R`$\frac{44}5$`],
R`The perpendicular from the origin meets the line at $(2/5,-1/5)$, distance $1/\sqrt5$. The half-chord length is $\sqrt{9-1/5}=2\sqrt{11/5}$. Multiplying half-chord by height gives $2\sqrt{11}/5$.`);
q(1,'perpendicular-bisectors','Coordinate geometry','25-2-7',4,
R`A circle passes through the three points $(0,0)$, $(6,0)$ and $(2,4)$. Find the point where its tangent at $(0,0)$ meets the line $x=6$.`,
R`$(6,-18)$`,[R`$(6,-2)$`,R`$(6,-6)$`,R`$(6,2)$`,R`$(6,18)$`],
R`The centre is $(3,b)$ from the horizontal chord. Equal squared distances to $(0,0)$ and $(2,4)$ give $9+b^2=1+(4-b)^2$, so $b=1$. The radius to the origin has gradient $1/3$, and its tangent has gradient $-3$, hence $y=-18$ at $x=6$.`);
q(1,'sector-ratio','Trigonometry','25-3-7',3,
R`A circular sector has area $18$ and perimeter $18$, including both radii. What is the smaller possible radius?`,
R`$3$`,[R`$2$`,R`$4$`,R`$6$`,R`$9$`],
R`With radius $r$ and arc length $L$, $rL/2=18$ and $L+2r=18$. Thus $r(18-2r)=36$, giving $r^2-9r+18=0$ and $r=3,6$. Both sector angles $L/r$ lie between $0$ and $2\pi$.`);
q(1,'ambiguous-triangle','Trigonometry','25-3-3',4,
R`Triangle $ABC$ has $A=30^\circ$, $BC=5$ and $AC=5\sqrt3$. There are two possible triangles. What is the sum of the two possible values of $AB$?`,
R`$15$`,[R`$10$`,R`$5\sqrt3$`,R`$10\sqrt3$`,R`$20$`],
R`The cosine rule with $c=AB$ gives $25=75+c^2-2(5\sqrt3)c(\sqrt3/2)$, so $c^2-15c+50=0$. The roots $5,10$ each give valid triangles by the cosine rule and triangle inequalities. Their sum is $15$.`);
q(1,'trig-abs','Trigonometry','25-3-13',4,
R`How many distinct solutions of $|\sin x|=\cos^2x$ belong to $-\pi\le x\le 2\pi$?`,
R`$6$`,[R`$2$`,R`$3$`,R`$8$`,R`$12$`],
R`Set $u=|\sin x|\in[0,1]$. Then $u=1-u^2$, with unique admissible root $(\sqrt5-1)/2$ strictly between zero and one. Each interval of length $\pi$ between successive multiples of $\pi$ contains exactly two such values of $x$. There are three such intervals and no endpoint solutions.`);
q(1,'log-reciprocal','Logarithms','25-4-2',4,
R`For $x>1$, suppose $\log_2x+\log_x2=\frac52$. What is the product of the two possible values of $x$?`,
R`$4\sqrt2$`,[R`$4$`,R`$2\sqrt2$`,R`$8$`,R`$2^{5}$`],
R`Putting $t=\log_2x>0$ gives $t+1/t=5/2$, or $(2t-1)(t-2)=0$. Therefore $x=\sqrt2$ or $4$, with product $4\sqrt2$.`);
q(1,'exponential-minimum','Logarithms','25-4-4',4,
R`The equation $9^x-4\cdot3^x+k=0$ has exactly one real solution $x$, with $k\ne0$. Which option gives all possible values of $k$?`,
R`$4$ or a negative number`,[R`$4$ only`,R`$0<k<4$`,R`$k<0$ only`,R`$k\le4$`],
R`Set $t=3^x>0$. Then $t^2-4t+k=0$. For $k<0$ there is exactly one positive root (product negative). For $0<k<4$ there are two distinct positive roots (positive product and sum). At $k=4$ there is one repeated positive root; $k>4$ yields no real roots. The excluded $k=0$ would also have one positive root.`);
q(1,'normal-axis','Differentiation','25-5-4',4,
R`For $x>0$, let $f(x)=\sqrt{x}$. The normal at $(a,f(a))$ passes through $(0,18)$. What is $a$?`,
R`$4$`,[R`$\left(\frac32\right)^2$`,R`$9$`,R`$\frac32$`,R`$\left(\frac52\right)^2$`],
R`The tangent gradient is $1/(2\sqrt a)$, so the normal gradient is $-2\sqrt a$. Writing $t=\sqrt a$, its intercept is $t+2t^3$, giving $2t^3+t=18$. The left side strictly increases for $t>0$ and $t=2$ works, so $a=4$.`);
q(1,'symmetric-stationary','Differentiation','25-5-5',4,
R`The polynomial $f(x)=x^3-6x^2+ax+b$ has two distinct stationary points at $x=p$ and $x=q$. Their horizontal separation is $2$. Find $a$.`,
R`$9$`,[R`$3$`,R`$6$`,R`$12$`,R`$15$`],
R`The roots of $f'(x)=3x^2-12x+a$ sum to $4$. Separation $2$ implies roots $1,3$; their product is $3=a/3$, so $a=9$.`);
q(1,'equal-curves','Integration','25-6-4',4,
R`The curves $y=x^2$ and $y=2x+a$ enclose an area of $\frac{32}{3}$. What is $a$?`,
R`$3$`,[R`$1$`,R`$2$`,R`$4$`,R`$7$`],
R`Their difference is $a+1-(x-1)^2$. Write $d=\sqrt{a+1}>0$. Direct integration of this quadratic between $1-d$ and $1+d$ gives $4d^3/3$. Thus $d=2$, and $a=3$.`);
q(1,'trapezium-error','Integration','25-6-8',4,
R`The trapezium rule with two equal strips on $[0,2]$ gives an estimate $T$ for $\int_0^2 (ax^2+bx+c)\,dx$. Given that $T$ exceeds the exact integral by $2$, find $a$.`,
R`$6$`,[R`$1$`,R`$2$`,R`$3$`,R`$12$`],
R`The strip width is $1$. The trapezium total is $(f(0)+2f(1)+f(2))/2=3a+2b+2c$. The exact integral is $8a/3+2b+2c$. Their difference is $a/3=2$, so $a=6$.`);
q(1,'integral-stationary','Integration','25-6-6',4,
R`Define $F(x)=\int_0^x (t^2-4t+3)\,dt$. How many distinct real solutions does $F(x)=F(1)$ have?`,
R`$2$`,[R`$0$`,R`$1$`,R`$3$`,R`$4$`],
R`Integrating gives $F(x)=x^3/3-2x^2+3x$ and $F(1)=4/3$. The equation is $x^3-6x^2+9x-4=(x-1)^2(x-4)=0$. The distinct roots are $1$ and $4$.`);
q(1,'graph-shift','Graphs','25-7-10',4,
R`The graph $y=f(x)$ meets the horizontal line $y=5$ only at $x=-2$ and $x=6$. At what $x$-values does $y=2f(3-2x)-7$ meet $y=3$?`,
R`$-\frac32,\frac52$`,[R`$-\frac52,\frac32$`,R`$-1,3$`,R`$1,5$`,R`$-7,9$`],
R`The equality reduces to $f(3-2x)=5$, so $3-2x=-2$ or $6$. Solving gives $x=5/2$ or $-3/2$. The premise excludes other solutions.`);
q(1,'reciprocal-composition','Graphs','25-7-11',4,
R`Let $f(x)=\frac{x}{x-1}$ for $x\ne1$. For how many real $x$ is $f(f(x))=x$ true, with both applications defined?`,
`Infinitely many`,[R`$0$`,R`$1$`,R`$2$`,R`$3$`],
R`For $x\ne1$, $f(x)-1=1/(x-1)\ne0$, so the second application is defined. Simplifying $f(f(x))=[x/(x-1)]/[1/(x-1)]=x$. It works for every real $x$ except $1$.`);
q(1,'dice-condition','Probability','25-8-16',4,
R`Two fair six-sided dice are rolled independently. Given that the product of their scores is divisible by $3$, what is the probability that the sum of their scores is even?`,
R`$\frac12$`,[R`$\frac13$`,R`$\frac59$`,R`$\frac35$`,R`$\frac23$`],
R`There are $36-4^2=20$ eligible ordered pairs. There are $18$ even-sum pairs overall (both odd or both even). Among pairs with neither score a multiple of $3$, there are $2^2+2^2=8$ even-sum pairs. Hence $10/20=1/2$.`);
q(1,'combined-means','Statistics','25-8-17',3,
R`Two classes have mean scores $62$ and $74$. When an additional student scoring $86$ joins the first class, its mean increases by $2$. The combined mean of the original two classes was $70$. How many students were originally in the second class?`,
R`$22$`,[R`$11$`,R`$12$`,R`$20$`,R`$24$`],
R`If the first class originally has $m$ students, $(62m+86)/(m+1)=64$ gives $m=11$. With second class size $n$, $62(11)+74n=70(11+n)$ gives $4n=88$, so $n=22$.`);
q(1,'frequency-area','Statistics','25-8-18',4,
R`In a histogram with exactly three classes, the class $0\le x<10$ has frequency $12$. A second class $10\le x<25$ has a bar twice as tall as the first. A third class $25\le x<30$ has a bar half as tall as the first. What fraction of the observations belong to the second class?`,
R`$\frac{12}{17}$`,[R`$\frac23$`,R`$\frac47$`,R`$\frac35$`,R`$\frac34$`],
R`Bar height is proportional to frequency density. The second and third frequencies are respectively $12(15/10)2=36$ and $12(5/10)/2=3$. The fraction is $36/(12+36+3)=12/17$.`);
q(1,'counting-divisors','Algebra','25-8-2',4,
R`How many positive divisors of $2^5\cdot3^4\cdot5^2$ are divisible by $12$ but not by $90$?`,
R`$24$`,[R`$12$`,R`$18$`,R`$30$`,R`$48$`],
R`A divisor $2^a3^b5^c$ divisible by $12$ requires $a\ge2,b\ge1$, so there are $4\cdot4\cdot3=48$. Of these, divisibility by $90$ additionally requires $b\ge2,c\ge1$, giving $4\cdot3\cdot2=24$. Subtract to get $24$.`);
// PAPER 2 — reasoning, proof, and precise error identification.
q(2,'quantifier-order','Logic','26-9-13',4,
R`Consider the claim: "For every positive real $x$ there is a positive integer $n$ for which $nx>100$." Which statement is its exact negation?`,
R`There is a positive real $x$ such that for every positive integer $n$, $nx\le100$.`,[R`For every positive real $x$, there is a positive integer $n$ for which $nx\le100$.`,R`There is a positive integer $n$ such that every positive real $x$ satisfies $nx\le100$.`,R`There is a positive real $x$ and a positive integer $n$ with $nx\le100$.`,R`For every positive integer $n$, there is a positive real $x$ for which $nx\le100$.`],
R`Negating each quantifier reverses it, while preserving the order and domains: not "for every $x$, there exists $n$" becomes "there exists $x$, for every $n$". The negation of $nx>100$ is $nx\le100$.`);
q(2,'contraposition-chain','Logic','26-9-10',4,
R`For every integer $n$, statements $P(n)$, $Q(n)$ and $R(n)$ satisfy: $P$ implies $Q$, and if $R$ is false then $Q$ is false. Which statement must hold for every $n$?`,
R`If $R$ is false then $P$ is false.`,[R`If $R$ is true then $P$ is true.`,R`If $P$ is false then $R$ is true.`,R`If $Q$ is true then $P$ is true.`,R`If $R$ is true then $Q$ is true.`],
R`The second premise has contrapositive $Q$ implies $R$. Hence $P$ implies $Q$ implies $R$; the contrapositive is that false $R$ implies false $P$. For counterexamples to the other options, take $(P,Q,R)$ to be $(0,0,0)$, $(0,0,1)$ or $(0,1,1)$, where $0$ means false and $1$ means true.`);
q(2,'necessary-absolute','Logic','26-9-8',4,
R`Which condition on real $a,b$ is necessary and sufficient for $|a+b|=|a-b|$?`,
R`At least one of $a,b$ is zero.`,[R`$a=b$`,R`$a=-b$`,R`$a^2=b^2$`,R`Exactly one of $a,b$ is zero.`],
R`Both absolute values are nonnegative, so equality is equivalent to equality of squares: $(a+b)^2=(a-b)^2$ iff $4ab=0$. This includes the case $a=b=0$.`);
q(2,'logical-or-divisibility','Logic','26-9-3',4,
R`For integers $n$, which condition is equivalent to "$n$ is divisible by $4$ or $n$ is divisible by $6$", where or is inclusive?`,
R`$n$ is even and either $n/2$ is even or $n/2$ is divisible by $3$.`,[R`$n$ is even.`,R`$n$ is divisible by $12$.`,R`$n$ is divisible by $2$ or $3$.`,R`$n$ is even and is not divisible by $12$.`],
R`Both $4$ and $6$ contain the factor $2$. If $n=2k$, divisibility by $4$ or $6$ is exactly divisibility of $k$ by $2$ or $3$. No exclusion is made for numbers divisible by both.`);
q(2,'proof-parity-squares','Proof','26-10-1',4,
R`Let $a,b$ be integers. Which observation is sufficient to establish that if $a^2+b^2$ is divisible by $4$, both $a$ and $b$ are even?`,
R`An integer square has remainder either $0$ or $1$ modulo $4$, and has remainder $0$ exactly when its base is even.`,[R`Every even square is divisible by $4$.`,R`The sum of two odd numbers is even.`,R`If both integers are odd, their product is odd.`,R`An integer square is always nonnegative.`],
R`The only way two residues from $\{0,1\}$ can sum to a multiple of $4$ is if both are zero. Their bases must therefore both be even. The observation that even squares are divisible by four proves only the reverse direction.`);
q(2,'contradiction-rational','Proof','26-10-3',4,
R`Suppose $a$ is irrational. A student wants to prove that $\frac{2a+1}{a-3}$ is irrational. Assuming it is rational, call it $r$. Which next step is needed before solving for $a$?`,
R`Show that $r\ne2$.`,[R`Show that $a\ne0$.`,R`Show that $r$ is an integer.`,R`Show that $r\ne3$.`,R`Show that $a>3$.`],
R`Since $a$ is irrational, $a\ne3$ and the quotient exists. Rearranging gives $(r-2)a=3r+1$. If $r=2$, this says $0=7$, a contradiction. Thus $a=(3r+1)/(r-2)$ is rational whenever $r$ is rational, contradicting the premise.`);
q(2,'counterexample-root-order','Proof','26-10-4',4,
R`A claim says: if $f$ and $g$ are monic quadratics, each with two distinct real roots, their sum $f+g$ also has two distinct real roots. Which pair disproves this?`,
R`$f(x)=(x-3)^2-1$, $g(x)=(x+3)^2-1$`,[R`$f(x)=x^2-1$, $g(x)=x^2-4$`,R`$f(x)=(x-1)^2-4$, $g(x)=(x+1)^2-4$`,R`$f(x)=x(x-2)$, $g(x)=x(x+2)-1$`,R`$f(x)=(x+2)^2-1$, $g(x)=(x+2)^2-4$`],
R`The quadratics $(x-3)^2-1$ and $(x+3)^2-1$ have roots $2,4$ and $-4,-2$ respectively. Their sum is $2x^2+16$, which has no real roots. Each other sum is an upward-opening quadratic that takes a negative value at $x=0$ or $x=-2$, so has two distinct real roots.`);
q(2,'invalid-squaring-ineq','Identifying errors','26-11-10',4,
R`A student argues: "Since $x<-1$, squaring gives $x^2<1$. Hence the original inequality has no solution with $|x|>1$." Which is the first incorrect step?`,
R`Squaring both negative sides without reversing the inequality.`,[R`Replacing $(-1)^2$ with $1$.`,R`Using a strict inequality rather than a non-strict inequality.`,R`Assuming $x$ is real.`,R`Taking the absolute value of a negative number.`],
R`The square function is strictly decreasing on negative inputs. For $x<-1$, indeed $-x>1$, giving $x^2>1$. The first incorrect step is $x^2<1$.`);
q(2,'proof-invalid-root','Identifying errors','26-11-8',3,
R`A student tries to show that $\sqrt{x^2+4x+4}=x+2$ for all real $x$, using: (1) $x^2+4x+4=(x+2)^2$; (2) $\sqrt{(x+2)^2}=x+2$; (3) therefore the claimed identity holds. Which is the exact restriction that repairs this proof?`,
R`$x\ge-2$`,[R`$x\le-2$`,R`$x>-2$`,R`$x\ge0$`,R`$x\ne-2$`],
R`For real $u$, the principal square root satisfies $\sqrt{u^2}=|u|$, not necessarily $u$. Equality with $u$ holds exactly when $u\ge0$. With $u=x+2$, this means $x\ge-2$, including the endpoint.`);
q(2,'factor-conditional','Identifying errors','26-11-2',4,
R`A proof of "$x^3=x$ implies $x=1$" divides by $x$ and obtains $x^2=1$, then takes the positive square root. Which is the smallest complete set of changes needed to obtain all real solutions?`,
R`Handle $x=0$ before division and keep both signs when solving $x^2=1$.`,[R`Handle $x=0$ only.`,R`Keep both signs only.`,R`Restrict the domain to $x>0$.`,R`Replace the equality $x^2=1$ by $x^2\ge1$.`],
R`Division can lose the solution $x=0$, and squaring is not injective on all real numbers. Both repairs are required, yielding $x=-1,0,1$; neither repair alone recovers all three.`);
q(2,'proof-ordered-chain','Proof','26-10-8',4,
R`A proof seeks to establish that $a+b\ge2$ when $a,b>0$ and $ab=1$. The statements below are to be used exactly once in a forward deductive chain. I: $(a-b)^2\ge0$. II: $(a+b)^2\ge4ab$. III: $(a+b)^2\ge4$. IV: $a+b\ge2$. Which is a valid order?`,
R`I, II, III, IV`,[R`II, IV, I, III`,R`III, II, IV, I`,R`IV, III, I, II`,R`II, III, IV, I`],
R`Start with the universally true square inequality I; add $4ab$ to both sides to obtain II; substitute $ab=1$ for III; then use $a+b>0$ to take the square root and get IV. Other orders assume an unproved inequality or place a premise after its consequence.`);
q(2,'nonzero-product-proof','Proof','26-10-9',4,
R`Real numbers $a,b,c$ satisfy $a+b+c=0$ and $abc\ne0$. Which statement is necessarily true?`,
R`At least one pair has a negative product and at least one pair has a positive product.`,[R`Exactly one of $a,b,c$ is negative.`,R`Exactly two of $a,b,c$ are negative.`,R`The product $abc$ is positive.`,R`All three pairwise products are negative.`],
R`Nonzero reals summing to zero cannot all share a sign. There must be two of one sign and one of the other. The equal-sign pair has positive product, while each opposite-sign pair has negative product. Either overall sign distribution is possible.`);
q(2,'monotonic-derivative','Logic','26-9-11',5,
R`For a polynomial $f$, let $P$ mean "$f'(x)>0$ for every real $x$" and $Q$ mean "$f$ is strictly increasing on the real line". Which is correct?`,
R`$P$ is sufficient but not necessary for $Q$.`,[R`$P$ is necessary but not sufficient for $Q$.`,R`$P$ is both necessary and sufficient for $Q$.`,R`$P$ is neither necessary nor sufficient for $Q$.`,R`No polynomial satisfies both $P$ and $Q$.`],
R`A positive gradient everywhere guarantees strict increase, and $f(x)=x$ satisfies both conditions. But $f(x)=x^3$ is strictly increasing and $f'(0)=0$, so strict increase does not force positive gradient at every point.`);
q(2,'quantifier-sufficient','Logic','26-9-14',3,
R`Let $a$ be real. Statement $P$: there exists a real $x$ such that $(x-a)^2<1$. Statement $Q$: there exists a real $x$ such that $(x-a)^2<-1$. Which description is correct?`,
R`$P$ is true for every $a$ and $Q$ is false for every $a$.`,[R`Both statements are always true.`,R`Both statements are always false.`,R`$P$ is true exactly when $|a|<1$.`,R`$Q$ is true exactly when $a<0$.`],
R`Choose the witness $x=a$ for $P$: the square is zero. No real square is negative, so $Q$ has no witness for any value of $a$.`);
q(2,'inverse-function','Proof','26-10-5',5,
R`Let $f$ be a function from the real numbers to the real numbers. Assume $f(f(x))=2x$ for every real $x$. Which equality must hold for every real $x$?`,
R`$f(2x)=2f(x)$`,[R`$f(x)=2x$`,R`$f(x)=x$`,R`$f(1)=1$`,R`$f(x+1)=f(x)+2$`],
R`Apply $f$ to $f(f(x))=2x$ to get $f(f(f(x)))=f(2x)$. Applying the original property with input $f(x)$ instead gives $f(f(f(x)))=2f(x)$. Equate these results. The function $f(x)=\sqrt2x$ satisfies the premise and disproves all four other alternatives. `);
q(2,'necessary-circle','Logic','26-9-8',3,
R`For real $a,b,c$, which condition is necessary and sufficient for the line $y=ax+b$ to pass through the centre of the circle $(x-2)^2+(y-c)^2=9$?`,
R`$2a+b=c$`,[R`$a+b=c$`,R`$a^2+b^2=9$`,R`$2a+c=b$`,R`$c^2=a^2+b^2$`],
R`The circle's centre is $(2,c)$. The line contains that ordered pair precisely when $c=2a+b$. The radius contributes no restriction.`);
q(2,'rational-domain-counter','Identifying errors','26-11-6',3,
R`A student argues that $\frac{x^2-9}{x-3}=x+3$ for every real $x$. Which statement most accurately describes the error?`,
R`The equality holds only on the domain of the original expression, namely $x\ne3$.`,[R`The equality does not hold for negative values of $x$.`,R`The equality holds exactly when $x\ne-3$.`,R`The numerator cannot be factored into real linear factors.`,R`The equality fails whenever $x^2-9=0$.`],
R`Factoring gives $(x-3)(x+3)/(x-3)$; cancellation is legitimate when $x\ne3$. At $x=-3$, the numerator is zero but the denominator nonzero, and the equality holds. At $x=3$, the original expression is undefined.`);
q(2,'proof-multiple-three','Proof','26-10-2',4,
R`A student conjectures that $6$ divides $n(n+1)(n+2)$ for every integer $n$. Which proof establishes the conjecture?`,
R`Among three consecutive integers at least one is even, and exactly one is divisible by $3$; hence their product has factors $2$ and $3$, which are coprime.`,[R`The conjecture holds for $n=0,1,2$, so it holds for all integers.`,R`Among three consecutive integers exactly one is divisible by $6$.`,R`One of the integers is even, so their product is divisible by $6$.`,R`Every integer divisible by $2$ is also divisible by $3$.`],
R`Consecutive integers cycle through the residues modulo $3$ and include an even integer. Thus their product is divisible by both $2$ and $3$. Coprimality guarantees divisibility by $6$. A few examples are not a universal proof.`);
q(2,'counterexample-inequality-product','Proof','26-10-4',3,
R`A claim says: if $a<b$ and $c<d$, then $ac<bd$. Which choice is a counterexample?`,
R`$a=-4,b=-3,c=-2,d=-1$`,[R`$a=1,b=2,c=1,d=2$`,R`$a=-2,b=1,c=2,d=3$`,R`$a=1,b=2,c=-1,d=1$`,R`$a=0,b=2,c=-2,d=2$`],
R`For the correct choice, both strict premises hold, yet $ac=8$ and $bd=3$. For all other choices the products satisfy $ac<bd$.`);
q(2,'log-domain-proof','Identifying errors','26-11-6',4,
R`A student writes $\log_2(x^2)=2\log_2x$, then concludes that $\log_2(x^2)=4$ has exactly one real solution, $x=4$. What is the exact error?`,
R`The substitution narrows the domain from $x\ne0$ to $x>0$, losing $x=-4$.`,[R`The logarithm law is never valid.`,R`The substitution expands the domain to include $x=0$.`,R`The base $2$ is inadmissible for logarithms.`,R`The simplification loses $x=0$.`],
R`The original logarithm is defined for both positive and negative nonzero $x$. Equivalently $x^2=16$, with solutions $\pm4$. Writing $2\log_2x$ is valid only for positive $x$; the domain-preserving identity is $2\log_2|x|$.`);
q(2,'necessary-sum-squares','Logic','26-9-12',4,
R`For arbitrary real $a,b$, consider $P$: $a^2+b^2<1$, and $Q$: $|a|+|b|<1$. Which is true?`,
R`$Q$ is sufficient but not necessary for $P$.`,[R`$P$ is sufficient but not necessary for $Q$.`,R`$P$ and $Q$ are equivalent.`,R`Neither implies the other.`,R`Both are impossible.`],
R`If $Q$ holds, then $a^2+b^2\le(|a|+|b|)^2<1$. But with $a=b=3/5$, $a^2+b^2=18/25<1$ and $|a|+|b|=6/5>1$. Therefore $Q$ implies $P$ but not conversely.`);
q(2,'logic-empty-premise','Logic','26-9-5',4,
R`Which of these universal implications is true for all real $x$, even though its premise is never true?`,
R`If $x^2<0$, then $x=5$.`,[R`If $x^2=0$, then $x=5$.`,R`If $x^2>0$, then $x=5$.`,R`If $x=5$, then $x^2<0$.`,R`If $x^2\le0$, then $x=5$.`],
R`No real square is negative, so there is no real $x$ making the premise true and the conclusion false. The implication holds vacuously. Each other implication has a counterexample, such as $0$, $1$ or $5$.`);
q(2,'proof-geometric-positive','Proof','26-10-7',3,
R`A triangle has sides $a,b,c$ and perimeter $20$. A student conjectures that $a,b,c$ must each be less than $10$. Which fact justifies this conjecture?`,
R`Each side is strictly less than the sum of the other two, so $a<20-a$, and similarly for the other sides.`,[R`At least one side is less than $10$, because the mean is $20/3$.`,R`Each side is less than the entire perimeter.`,R`Every triangle is equilateral.`,R`The longest side is always less than twice the shortest side.`],
R`The strict triangle inequality holds for nondegenerate triangles. Applying it to each side gives twice that side less than the perimeter; hence all three are less than $10$.`);
q(2,'polynomial-sign-counter','Proof','26-10-4',3,
R`The claim is: if a cubic polynomial $f$ has three distinct real roots, then $f'$ has three distinct real roots. Which reason most directly disproves this claim?`,
R`Take $f(x)=x^3-x$; it has three distinct real roots, while $f'(x)=3x^2-1$ has only two.`,[R`Take $f(x)=x^3$; its derivative vanishes only at $0$.`,R`Take $f(x)=x^2-1$; its derivative is linear.`,R`Take $f(x)=x^3+x$; it has one real root.`,R`The derivative of every cubic has no real roots.`],
R`The correct counterexample must satisfy the hypothesis. $x^3-x=x(x-1)(x+1)$ has roots $-1,0,1$; its derivative has precisely two roots. The other examples fail to satisfy the cubic-with-three-roots premise or make a false assertion.`);
q(2,'proof-unique-mean','Proof','26-10-9',5,
R`Three real numbers $a,b,c$ satisfy $a+b+c=0$ and $a^2+b^2+c^2=6$. Which statement must be true?`,
R`$ab+bc+ca=-3$`,[R`$abc=0$`,R`Exactly two of the numbers are positive.`,R`$a,b,c$ are distinct.`,R`At least one of their absolute values exceeds $2$.`],
R`Expand $(a+b+c)^2=0=a^2+b^2+c^2+2(ab+bc+ca)$. Thus $ab+bc+ca=-3$. The example $(1,1,-2)$ disproves the zero-product and distinctness claims and has no magnitude exceeding $2$; $(-1,-1,2)$ disproves exactly two positive numbers.`);
q(2,'uniform-quadratic-interval','Logic','26-9-11',5,
R`For real $a$, consider the statement: for every real $x$, if $x^2\le4$ then $x^2-2ax\le8$. Which restriction on $a$ is both necessary and sufficient?`,
R`$-1\le a\le1$`,[R`$-2\le a\le2$`,R`$-1<a<1$`,R`$a\le1$`,R`$a=0$`],
R`Necessity: taking $x=2$ gives $4-4a\le8$, or $a\ge-1$; taking $x=-2$ gives $a\le1$. Sufficiency: if $|a|\le1$ and $|x|\le2$, then $x^2-2ax\le x^2+2|a||x|\le4+4=8$.`);
q(2,'sequence-positive-condition','Logic','26-9-12',5,
R`An arithmetic progression has initial term $a$ and common difference $d$. Which is necessary and sufficient for the sum of its first $n$ terms to be positive for every positive integer $n$?`,
R`$a>0$ and $d\ge0$`,[R`$a\ge0$ and $d>0$`,R`$a+d>0$`,R`$a>0$ and $d>0$`,R`$d\ge0$`],
R`The case $n=1$ forces $a>0$. As $S_n/n=a+(n-1)d/2$, a negative $d$ eventually makes this expression negative, so $d\ge0$ is necessary. These conditions are sufficient since $a+(n-1)d/2\ge a>0$.`);
q(2,'proof-orbit-remainders','Proof','26-10-9',5,
R`Five distinct integers are selected from $1$ to $8$ inclusive. Which claim must hold?`,
R`Two selected integers have sum $9$.`,[R`Two selected integers have sum $8$.`,R`Exactly two selected integers are odd.`,R`Two selected integers have difference $4$ and sum $9$.`,R`A selected integer is divisible by $3$.`],
R`Partition the eight integers into four disjoint pairs $(1,8),(2,7),(3,6),(4,5)$. Selecting five requires choosing both members of at least one pair, proving the claim. The set $\{1,2,4,5,7\}$ disproves the divisibility claim and the exactly-two-odd claim; $\{1,2,3,4,8\}$ disproves the sum-$8$ claim (distinct pairs). A pair summing to $9$ cannot have even difference $4$.`);
q(2,'f-even-odd','Proof','26-10-5',5,
R`Functions $f$ and $g$ are defined on all real numbers, both taking real values. Suppose $f(-x)=f(x)$ and $g(-x)=-g(x)$ for every real $x$. Which statement must be true?`,
R`$f(g(-x))=f(g(x))$ for every $x$.`,[R`$g(f(-x))=-g(f(x))$ for every $x$.`,R`$f(x)g(x)=f(-x)g(-x)$ for every $x$.`,R`$f(0)=0$.`,R`$f(g(x))=g(f(x))$ for every $x$.`],
R`Use $g(-x)=-g(x)$ followed by $f(-u)=f(u)$. For the other options take $f(x)=x^2+1$ and $g(x)=2x$. They satisfy both assumptions but disprove each alternative (use $x=1$ or $x=0$ as appropriate).`);
q(2,'independence-condition','Logic','26-9-8',5,
R`Events $A,B$ satisfy $0<P(A)<1$ and $0<P(B)<1$. Which is necessary and sufficient for $A$ and $B$ to be independent?`,
R`$P(A\mid B)=P(A\mid B^c)$`,[R`$P(A\mid B)=P(B\mid A)$`,R`$P(A\cap B)=0$`,R`$P(A\cup B)=1$`,R`$P(A)=P(B)$`],
R`Independence gives each conditional probability equal to $P(A)$. Conversely, if both equal $t$, then $P(A)=tP(B)+t(1-P(B))=t$. Thus $P(A\mid B)=P(A)$, exactly independence. The strict probability assumptions ensure both conditional probabilities exist. For the other choices, take $A$ and $B$ to be heads and tails of the same fair coin toss. Those four equalities all hold, yet the events are dependent.`);
q(2,'proof-product-ratio','Identifying errors','26-11-10',5,
R`A student aims to prove that $a>b$ for nonzero real $a,b$ implies $1/a<1/b$. They write $1/b-1/a=(a-b)/(ab)>0$. Which extra condition is necessary and sufficient for this deduction to be valid?`,
R`$ab>0$`,[R`$a+b>0$`,R`$a>0$`,R`$b<0$`,R`$|a|>|b|$`],
R`The numerator $a-b$ is strictly positive by hypothesis. Therefore the fraction is strictly positive exactly when the denominator is positive. Both positive and both negative numbers satisfy this; opposite signs do not.`);
q(2,'three-quantifier-functions','Logic','26-9-13',5,
R`A function $f$ maps real numbers to real numbers. Which statement is the exact negation of "There exists a real $a$ such that for every real $x>a$, $f(x)>0$"?`,
R`For every real $a$, there is a real $x>a$ such that $f(x)\le0$.`,[R`For every real $a$, every real $x>a$ satisfies $f(x)\le0$.`,R`There exists a real $a$ for which every real $x>a$ satisfies $f(x)\le0$.`,R`There exists a real $x$ such that $f(x)\le0$.`,R`For every real $a$, there is a real $x\le a$ such that $f(x)\le0$.`],
R`The quantified statement asserts eventual strict positivity. Its failure says that no matter which proposed threshold $a$ is chosen, there is a witness to failure strictly beyond that threshold: $x>a$ and $f(x)\le0$. The bound $x>a$ is not itself negated.`);
q(2,'equal-areas-condition','Proof','26-10-9',5,
R`A continuous real function $f$ satisfies $f(2-x)=-f(x)$ for every real $x$. Which statement must be true?`,
R`$\int_0^2 f(x)\,dx=0$`,[R`$f(0)=0$`,R`$f(x)\ge0$ for $x\ge1$`,R`$f$ is increasing on the real line.`,R`The total geometric area between the graph and the axis on $[0,2]$ is zero.`],
R`The graph has point symmetry about $(1,0)$, so signed areas on either side of $x=1$ cancel; the integrals over $[0,1]$ and $[1,2]$ are opposites. For the other claims take $f(x)=1-x$; it satisfies the assumption, but is decreasing, is negative for $x>1$, has $f(0)=1$, and encloses positive geometric area.`);
return Object.freeze(bank.map(x=>Object.freeze(x)));
})();
