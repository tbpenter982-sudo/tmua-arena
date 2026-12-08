(()=>{
const {add,q,N}=window.ArenaLessons;
// Conceptual exercises intentionally use distinct cases, not numeric clones.
const L=(i,r,t,items)=>add('26-9-'+i,r,t,a=>items[a-3],items.length);
const P=(i,r,t,items)=>add('26-10-'+i,r,t,a=>items[a-3],items.length);
const E=(i,r,t,items)=>add('26-11-'+i,r,t,a=>items[a-3],items.length);
L(1,'A mathematical statement is true or false on its specified domain. Universal claims need proof; one counterexample refutes them.','Do not mistake a plausible example for a universal proof.',[
q('Which is true for every real x?','x²≥0',['x>0','x²>x','x²≠0'],'Squares of real numbers are nonnegative.'),
q('Which statement is false?','Every prime is odd',['2 is prime','9 is composite','Every even integer is divisible by 2'],'2 is an even prime.'),
q('Which statement is true for all integers n?','n(n+1) is even',['n² is odd','n+1>0','n/2 is an integer'],'Among consecutive integers one is even.')]);
L(2,'P AND Q holds exactly when both P and Q hold. For conditions on x, intersect their solution sets.','A value satisfying only one condition is excluded.',[
q('Solve x≥0 AND x<3.','0≤x<3',['x<3','x≥0','All real x'],'Both inequalities are required.'),
q('n is divisible by 4 AND 6. Which is equivalent?','12 divides n',['24 divides n','2 divides n','10 divides n'],'The common multiples are multiples of lcm(4,6)=12.'),
q('Solve x²<9 AND x>1.','1<x<3',['−3<x<3','x>1','−3<x<1'],'Intersect (−3,3) with (1,∞).')]);
L(3,'Inclusive OR is true if either proposition or both are true. Take the union of solution sets.','Do not treat OR as exclusive unless specified.',[
q('Solve x≤0 OR x≥2.','x≤0 or x≥2',['0≤x≤2','No solution','All real x'],'Either inequality is enough.'),
q('Which n satisfies both parts of “divisible by 3 OR 5”?','15',['9','10','7'],'15 is a common multiple; inclusive OR allows both.'),
q('Solve x≥2 OR x≤5.','All real x',['2≤x≤5','x<2','No solution'],'The overlapping rays cover the whole real line.')]);
L(4,'NOT reverses truth. The negation of x≥a is x<a, and NOT(P AND Q) is (NOT P) OR (NOT Q).','Negation of an inclusive inequality is strict.',[
q('Negate x>4.','x≤4',['x<4','x≥4','x=4'],'Complement includes equality.'),
q('Negate “n is even and positive”.','n is odd or nonpositive',['n is odd and nonpositive','n is positive','n is even or positive'],'De Morgan’s law: negate each and change AND to OR.'),
q('Negate “x<1 or x>4”.','1≤x≤4',['1<x<4','x≤1 or x≥4','x=1 or x=4'],'Neither inequality can hold.')]);
L(5,'P⇒Q means whenever P is true, Q is true. It fails only if P is true and Q is false.','Implication does not assert that P is true or that Q implies P.',[
q('When is P⇒Q false?','P true, Q false',['P false, Q true','Both false','Both true'],'Only a true premise with false conclusion refutes it.'),
q('Which holds for every integer n?','10|n ⇒ 5|n',['5|n ⇒ 10|n','2|n ⇒ 10|n','Odd n ⇒ 5|n'],'Every multiple of 10 is a multiple of 5.'),
q('P⇒Q and Q is false. What follows?','P is false',['P is true','Q is true','P and Q are equivalent'],'A true P would force Q true.')]);
L(6,'“If P then Q” means P⇒Q; P is sufficient, Q necessary for P.','The condition after if is the premise.',[
q('If n is a multiple of 8, then n is even. Which is sufficient for evenness?','Multiple of 8',['Oddness','Multiple of 3','Prime'],'The premise guarantees conclusion.'),
q('If x<−3 then x²>9. What is the conclusion?','x²>9',['x<−3','x>3','x²=9'],'The statement following then is the conclusion.'),
q('Which rewrites “x=0 if x²=0”?','x²=0 ⇒ x=0',['x=0 ⇒ x²=0 only','x²=0 ⇒ x≠0','x=0 ⇒ x²≠0'],'“Q if P” means P⇒Q.')]);
L(7,'“P only if Q” means P⇒Q. The condition after only if is necessary.','Do not reverse the arrow.',[
q('A number is divisible by 15 only if it is divisible by 3. What follows?','15|n ⇒ 3|n',['3|n ⇒ 15|n','15|n ⇒ 3∤n','3|n iff 15|n'],'The necessary condition is divisibility by 3.'),
q('“P only if Q” and not Q. What follows?','Not P',['P','Q','P iff Q'],'Contrapositive is not Q⇒not P.'),
q('x is a square integer only if x≥0. Which is necessary?','x≥0',['x>0','x≤0','x is prime'],'A square integer cannot be negative.')]);
L(8,'P iff Q requires both P⇒Q and Q⇒P. Each condition is necessary and sufficient for the other.','Proving only one direction is insufficient.',[
q('Which holds for every real x?','x²=1 iff |x|=1',['x²=1 iff x=1','x²>0 iff x>0','x²≥0 iff x≥0'],'Both −1 and 1 satisfy the equality.'),
q('Which is equivalent to n even?','n=2k for some integer k',['n=4k for some integer k','n>0','n prime'],'This is the definition of evenness.'),
q('P⇒Q and Q⇒P. What follows?','P iff Q',['P is always true','Q is always false','P⇒not Q'],'Both directions hold.')]);
L(9,'The converse of P⇒Q is Q⇒P. It need not share the original implication’s truth.','Do not confuse converse with contrapositive.',[
q('Converse of “if x>2 then x>0”?','If x>0 then x>2',['If x≤0 then x≤2','If x≤2 then x≤0','If x>2 then x>0'],'Reverse premise and conclusion only.'),
q('If n is divisible by 9 then n divisible by 3. Which disproves converse?','n=3',['n=9','n=18','n=27'],'3 satisfies converse premise but not conclusion.'),
q('P⇒Q is true. What can be said of Q⇒P in general?','It may be true or false',['Always true','Always false','Equivalent to not Q⇒not P'],'The converse is independent in general.')]);
L(10,'The contrapositive of P⇒Q is not Q⇒not P and is logically equivalent.','Reverse AND negate both parts.',[
q('Contrapositive of “if n is divisible by 6 then n is even”?','If n is odd then 6 does not divide n',['If n even then 6 divides n','If 6 does not divide n then n odd','If n odd then 6 divides n'],'Negate conclusion and premise, reverse.'),
q('Contrapositive of x≥3⇒x²≥9?','x²<9⇒x<3',['x²≥9⇒x≥3','x≤3⇒x²≤9','x<3⇒x²<9'],'The negations are strict.'),
q('If not Q⇒not P is established, what also holds?','P⇒Q',['Q⇒P','P⇒not Q','Not P⇒not Q'],'Contraposition preserves truth.')]);
L(11,'Q is necessary for P when P⇒Q. To show necessary but not sufficient, exhibit Q true and P false.','Necessary does not mean sufficient.',[
q('Which is necessary but not sufficient for divisibility by 20?','Divisibility by 5',['Divisibility by 40','Divisibility by 20','Oddness'],'20|n implies 5|n, but n=5 refutes converse.'),
q('Which is necessary for x>5?','x>0',['x>6','x<0','x=5'],'All x>5 are positive.'),
q('P⇒Q, and Q⇒P fails. How does Q relate to P?','Necessary but not sufficient',['Sufficient but not necessary','Neither','Necessary and sufficient'],'P requires Q, but Q does not guarantee P.')]);
L(12,'P is sufficient for Q when P⇒Q. To show sufficient but not necessary, find Q true and P false.','A sufficient condition is not the only possible route.',[
q('Which is sufficient but not necessary for x²>16?','x>4',['x²≥16','x>0','x<4'],'x>4 guarantees it, but x=−5 also works.'),
q('Which guarantees n divisible by 3?','n divisible by 12',['n even','n positive','n odd'],'Every multiple of 12 is divisible by 3.'),
q('P⇒Q, but Q⇒P fails. How does P relate to Q?','Sufficient but not necessary',['Necessary but not sufficient','Neither','Equivalent'],'P guarantees Q but Q can occur without P.')]);
L(13,'A universal statement claims every member of a domain satisfies a property. A single counterexample disproves it.','Domain restrictions matter.',[
q('Which is true for every real x?','x²+2>0',['x>0','x²>0','x²>x'],'Square is nonnegative, so adding 2 makes positive.'),
q('To refute “every positive integer is composite”, what suffices?','Show 7 is prime',['Show 9 composite','Show 10 composite','Show a negative number'],'One member of the domain violating claim suffices.'),
q('Which universal claim is true?','Every multiple of 12 is even',['Every even number is divisible by 12','Every prime is odd','Every odd integer is prime'],'12k=2(6k).')]);
L(14,'An existential statement claims at least one member of a domain satisfies a property. Give a valid witness.','A witness must lie in the stated domain.',[
q('Which existential claim is true?','Some real x has x²=5',['Some real x has x²=−1','Some integer has x²=2','Some even integer is odd'],'x=√5 is a witness.'),
q('Which witnesses “there exists integer n with n²=49”?','n=−7',['n=−49','n=√7','n=0'],'(−7)²=49.'),
q('How do you disprove “there exists a real x with x²<0”?','Prove every real square is nonnegative',['Find one x with x²≥0','Try finitely many x','Give x=1 only'],'Need rule out every possible witness.')]);
L(15,'Negate ∀x P(x) to ∃x not P(x); negate ∃x P(x) to ∀x not P(x). Keep the domain unchanged.','Switch quantifier and negate predicate.',[
q('Negate “all positive integers are odd”.','Some positive integer is even',['All positive integers are even','Some negative integer is even','No positive integers exist'],'One positive counterexample is enough.'),
q('Negate “some real x satisfies x²=−1”.','Every real x satisfies x²≠−1',['Some real x satisfies x²≠−1','Every real x satisfies x²=−1','No real numbers exist'],'Negation switches exists to all.'),
q('Negate “every x>1 satisfies x²>4”.','Some x>1 satisfies x²≤4',['Some x≤1 satisfies x²≤4','Every x>1 satisfies x²≤4','Some x>1 satisfies x²<4'],'Keep x>1 as domain, negate strict inequality.')]);
L(16,'Two conditions are equivalent if each implies the other. Rewrite algebraically while preserving domain and reversibility.','Squaring and multiplying inequalities can lose equivalence.',[
q('Which is equivalent to |x|<3?','−3<x<3',['x<3','x>−3','x²>9'],'Distance from zero less than 3.'),
q('Which is equivalent to x²≥25?','x≤−5 or x≥5',['−5≤x≤5','x≥5','x≤−5'],'Both exterior rays including endpoints.'),
q('Which is equivalent to x²−x=0?','x=0 or x=1',['x=1','x=0','x>0'],'Factor x(x−1).')]);
P(1,'Direct proof starts from premises and derives conclusion by justified steps. For parity use n=2k or 2k+1.','Do not assume the conclusion.',[
q('Which proves sum of two even integers is even?','2a+2b=2(a+b)',['a+b is always even','Assume sum is even','2a+2b=ab'],'The expression is twice an integer.'),
q('Which proves square of an odd integer is odd?','(2k+1)²=2(2k²+2k)+1',['(2k+1)²=4k²+1 always','Odd squared is even','Assume square odd'],'The expression is one more than twice an integer.'),
q('If 5 divides n, which proves 5 divides n²?','n=5k ⇒ n²=5(5k²)',['n²=5k for all n','n=5k ⇒ n²=k²','Assume 5 divides n²'],'An integer multiple of 5 is exhibited.')]);
P(2,'Proof by cases covers every possibility and proves the claim in each.','Cases must be exhaustive.',[
q('To prove n²+n even for integers, which exhaustive cases work?','n even or n odd',['n positive or negative','n prime or composite','n>1 or n<1'],'Every integer has one parity.'),
q('To prove |x|≥x for real x, which cases suffice?','x≥0 and x<0',['x>0 and x<0','x=0 and x>0','x>1 and x<−1'],'The cases cover zero and all signs.'),
q('For n mod 3, which case split is exhaustive?','Remainder 0,1,2',['Remainder 1,2','Remainder 0,3','Remainder 0,1'],'Division by 3 permits exactly these remainders.')]);
P(3,'Proof by contradiction assumes the negation of the target and derives an impossibility from established premises.','Negate the claim precisely.',[
q('To prove no largest real number exists, assume what?','A largest real number M exists',['There is no largest real number','M is negative','M is an integer'],'Then M+1 contradicts maximality.'),
q('To prove all members of a set satisfy P by contradiction, assume what?','Some member does not satisfy P',['Every member satisfies P','No members exist','Every member fails P'],'Negate universal quantifier.'),
q('Assuming P false gives 0=1 using valid deductions. What follows?','P is true',['P is false','0=1 is true','P is undecidable'],'The negation leads to contradiction.')]);
P(4,'To disprove a universal implication, find a case where premise true and conclusion false.','A false premise does not refute an implication.',[
q('Counterexample to “if x²=9 then x=3”?','x=−3',['x=3','x=0','x=2'],'Premise true, conclusion false.'),
q('Counterexample to “all primes are odd”?','2',['3','5','9'],'2 is prime and even.'),
q('Counterexample to “if ab=0 then a=0”?','a=2,b=0',['a=0,b=2','a=1,b=1','a=0,b=0'],'Product zero but a nonzero.')]);
P(5,'Implications compose transitively: P⇒Q, Q⇒R yields P⇒R. Contrapositives can also be chained.','Follow arrows in their justified directions.',[
q('P⇒Q and Q⇒R. If P true, which follows?','R true',['R false','Q false','P false'],'Apply both implications.'),
q('P⇒Q and Q⇒R, and R false. What follows?','P false',['P true','Q true','R true'],'Use contrapositives twice.'),
q('P⇒Q and R⇒Q. What necessarily follows?','P⇒Q',['P⇒R','R⇒P','Q⇒P'],'A shared consequence does not imply a relation between premises.')]);
P(6,'A conjecture is a plausible generalisation suggested by evidence; it still needs proof or a counterexample.','Finite examples cannot establish a universal pattern.',[
q('Sequence 2,6,12,20,30 suggests which nth term starting n=1?','n(n+1)',['n²','2n','n³'],'The products 1×2,2×3,… fit.'),
q('Values f(1)=1, f(2)=4, f(3)=9 suggest f(n)=n². What is this?','A conjecture',['A proof','A contradiction','A definition forced by data'],'Finite examples are evidence only.'),
q('Successive differences 3,5,7,9 suggest which sequence starting at 1?','1,4,9,16,25',['1,3,5,7,9','1,2,4,8,16','1,4,7,10,13'],'Add the successive differences.')]);
P(7,'To justify a conjecture, derive a general identity or proof from definitions, not selected examples.','A numerical pattern alone is not proof.',[
q('Which identity proves consecutive integer product even?','Either n=2k or n+1=2k',['n(n+1)=n²','n(n+1) is always odd','n+1=n'],'One factor is even, so product is even.'),
q('Which proves difference of consecutive squares is odd?','(n+1)²−n²=2n+1',['(n+1)²−n²=1','(n+1)²−n²=2n','Check n=1'],'Expand to obtain an odd integer.'),
q('Which proves sum of first n positive integers is n(n+1)/2?','Pair forward and reversed sums to get n(n+1)',['Test n=3','Assume the formula','Use n² instead'],'Every pair has sum n+1; divide doubled sum by 2.')]);
P(8,'A proof is an ordered chain of statements where each follows from assumptions or earlier results.','Do not start by assuming the target.',[
q('Valid order to prove x²+4≥4x?','(x−2)²≥0; expand; rearrange',['Assume x²+4≥4x; conclude same','Divide by x without checking; expand','Square inequality without sign check'],'Start with a nonnegative square.'),
q('To prove even n has even n², which sequence?','n=2k; n²=4k²; n²=2(2k²)',['n² even; n=2k; conclude','n=2k; n²=2k²; conclude','n=2k+1; conclude even'],'Use definition, square, exhibit even factor.'),
q('For x>0 prove x+9/x≥6. Which start is valid?','(x−3)²≥0',['Assume x+9/x≥6','x−3≥0 for every x>0','x²+9=6x'],'Expand then divide by positive x.')]);
P(9,'For multi-step reasoning, isolate an invariant or known inequality, substitute premises and check equality cases.','Every implication must be justified.',[
q('a,b>0 and a+b=10. What is maximum ab?','25',['10','50','100'],'(a−b)²≥0 implies 100≥4ab, equality at a=b=5.'),
q('x>0. Minimum x+16/x?','8',['4','16','0'],'(x−4)²≥0 ⇒ x²+16≥8x; divide by x.'),
q('a,b real and a²+b²=2. Maximum a+b?','2',['√2','4','1'],'(a−b)²≥0 ⇒ 2ab≤2, so (a+b)²≤4, equality a=b=1.')]);
E(1,'Dividing by an expression assumes it is nonzero. Separate the zero case first.','A zero factor can represent a solution.',[
q('Solve x(x−5)=0. Which solution is lost by dividing by x?','0',['5','−5','1'],'x=0 makes the original product zero.'),
q('From (x−3)(x+1)=0, divide by x−3. Lost root?','3',['−1','1','−3'],'x−3 may vanish.'),
q('From xy=x, can you conclude y=1?','Only if x≠0',['Always','Only if y≠0','Never'],'x=0 allows any y.')]);
E(2,'Cancelling a common factor from an equation is division and requires a separate zero case.','Cancelling is not always reversible.',[
q('Cancel x−2 in (x−2)(x+3)=4(x−2). Lost solution?','2',['1','−3','4'],'Original equation also holds at x=2.'),
q('Simplify (x²−1)/(x−1). What restriction remains?','x≠1',['x≠−1','x>1','None'],'The original denominator cannot vanish.'),
q('Which is equivalent to (x−1)(x+4)=2(x−1)?','x=1 or x=−2',['x=−2','x=1','x=2'],'Bring to zero: (x−1)(x+2)=0.')]);
E(3,'A true implication does not guarantee its converse. Test the reverse direction independently.','Do not reverse arrows without proof.',[
q('If n divisible by 10 then n even. Disprove converse.','n=4',['n=10','n=20','n=30'],'4 even but not divisible by 10.'),
q('If x=−2 then x²=4. Which disproves converse?','x=2',['x=−2','x=0','x=1'],'x²=4 also at 2.'),
q('If P⇒Q, which is automatically equivalent?','not Q⇒not P',['Q⇒P','not P⇒not Q','P⇔Q'],'Only contrapositive is equivalent.')]);
E(4,'Equivalence requires reversible steps. One-way transformations may enlarge the solution set.','Check both implications.',[
q('Which conditions are not equivalent for real x?','x=2 and x²=4',['x=0 and x²=0','x>2 and x−2>0','|x|=3 and x²=9'],'x=−2 satisfies only square equation.'),
q('Which transformation is reversible for all real x?','x+3=5 ⇔ x=2',['x²=9 ⇔ x=3','x(x−1)=0 ⇔ x=1','x>0 ⇔ x²>0'],'Adding or subtracting a constant preserves equivalence.'),
q('From a=b conclude a²=b². Why is reverse not general?','a and b may be opposite signs',['Squares never equal','a=b is false','Both must be positive'],'For example a=2,b=−2.')]);
E(5,'Extraneous roots arise when a transformed equation is weaker than the original. Substitute candidates back.','Squaring loses sign information.',[
q('√(x+6)=x gives x=3 or −2 after squaring. Extraneous?','−2',['3','Both','Neither'],'Principal root cannot equal −2.'),
q('Solve √(x²)=−x. Which holds?','x≤0',['All real x','x≥0','x=1'],'|x|=−x exactly for nonpositive x.'),
q('√(x+12)=x gives x=4 or −3. Which satisfies original?','4',['−3','Both','Neither'],'Only nonnegative candidate can equal square root.')]);
E(6,'Respect domain before manipulating: log arguments positive, even roots nonnegative, denominators nonzero.','Simplification does not extend original domain.',[
q('Domain of log(x−3)+log(x+1)?','x>3',['x>−1','x≥3','x≠3'],'Both arguments positive.'),
q('Domain of √(x−2)/(x−4)?','x≥2, x≠4',['x>2','x≥2','All real x except 4'],'Radicand nonnegative, denominator nonzero.'),
q('Cancel (x−5) in (x²−25)/(x−5). Domain restriction?','x≠5',['x≠−5','x>5','None'],'Original denominator cannot be zero.')]);
E(7,'Squaring is order-preserving only on nonnegative numbers. Equality after squaring may lose sign information.','Compare absolute values, not signed values.',[
q('Disprove a²<b²⇒a<b.','a=1,b=−3',['a=1,b=3','a=−3,b=1','a=2,b=1'],'1<9 but 1>−3.'),
q('Which additional assumption makes a²<b²⇒a<b valid?','a,b≥0',['a,b≤0','a≥0,b<0','a and b are real'],'Squaring strictly increases on nonnegative reals.'),
q('From a²=b² what follows?','|a|=|b|',['a=b always','a+b>0','a,b≥0'],'Squares identify magnitude, not sign.')]);
E(8,'√(u²)=|u|. The principal square root is nonnegative.','Do not assume u≥0.',[
q('Simplify √((x−3)²).','|x−3|',['x−3','3−x','x²−9'],'Take the magnitude of the inner expression.'),
q('For x<−2, simplify √(x²).','−x',['x','x²','0'],'x is negative, so |x|=−x.'),
q('If x²=16, all real solutions?','x=−4 or x=4',['x=4','x=−4','x=16'],'Both signs square to 16.')]);
E(9,'Split problems into exhaustive sign, parity or zero cases before applying case-dependent operations.','Include boundaries and all branches.',[
q('Solve |x+2|=5. Which solution is missed by using x+2=5 only?','−7',['3','7','−3'],'The second branch is x+2=−5.'),
q('To solve x²=x, what case is missed by dividing by x?','x=0',['x=1','x=−1','x=2'],'Zero satisfies original.'),
q('For real a, |a|=a when a≥0. What is other case?','|a|=−a when a<0',['|a|=a when a<0','|a|=0 always','|a|=a² when a<0'],'Negative inputs must be negated.')]);
E(10,'Multiplying/dividing an inequality by negative reverses direction; unknown sign requires cases.','Do not multiply by a variable without knowing its sign.',[
q('Solve −3x>12.','x<−4',['x>−4','x<4','x>4'],'Divide by −3 and reverse.'),
q('If x<0 and a<b, what follows?','ax>bx',['ax<bx','ax=bx','a>b'],'Multiplication by negative reverses.'),
q('From a/x>b/x with x<0, what follows?','a<b',['a>b','a=b','No conclusion'],'Multiply by negative x and reverse.')]);
E(11,'Circular reasoning assumes the target (or an equivalent claim) as a premise without independent justification.','A proof must derive rather than presuppose the target.',[
q('Which is circular as a proof of P?','Assume P; infer P',['Assume not P; derive contradiction','Use Q and Q⇒P, with Q already proved','Derive P from definitions'],'It assumes the desired conclusion.'),
q('To prove A using B, then prove B only using unproved A, what is wrong?','Circular reasoning',['Proof by cases','Counterexample','Contrapositive'],'Neither assertion has independent support.'),
q('Which is not circular?','Use established P⇒Q and established P to derive Q',['Assume Q to prove Q','Derive P from Q and Q only from P','State desired result as premise'],'The premises are independently established.')]);
E(12,'P⇒Q establishes P sufficient for Q and Q necessary for P; the converse is needed for the other directions.','Necessary and sufficient are not interchangeable.',[
q('If n divisible by 8 implies n even, what is established?','Divisibility by 8 sufficient for evenness',['Divisibility by 8 necessary for evenness','Evenness sufficient for divisibility by 8','Equivalence'],'The premise guarantees conclusion.'),
q('P⇒Q but Q⇒P false. Which is true?','Q necessary but not sufficient for P',['Q sufficient but not necessary for P','P necessary for Q','P iff Q'],'P cannot hold without Q, but Q need not force P.'),
q('To establish P necessary for Q, prove what?','Q⇒P',['P⇒Q only','P⇒not Q','Q⇒not P'],'Q requires P.')]);
})();