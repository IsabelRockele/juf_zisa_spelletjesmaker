// Lokaal gegenereerd uit de bestaande werkbladfuncties
const WerkBron=(()=>{
  function getWorksheetPairs(targetTotal) {
        return targetTotal === 100
            ? [[0,100],[10,90],[20,80],[30,70],[40,60],[50,50]]
            : [[1,9],[2,8],[3,7],[4,6],[5,5],[0,10]];
    }

    
  function createWorksheetPage(type, targetTotal) {
        const page = document.createElement('div');
        page.className = `werkblad-pagina werkblad-${type}`;
        const identity = document.createElement('div');
        identity.className = 'werkblad-identiteit';
        identity.innerHTML = '<span>Naam: <i></i></span><span>Datum: <i></i></span>';
        const title = document.createElement('h2');
        title.textContent = 'Verliefde Harten';
        const instruction = document.createElement('p');
        instruction.className = 'opdracht';
        const instructions = {
            zoeken: `Kleur de twee helften die samen ${targetTotal} vormen in dezelfde kleur.`,
            verbinden: `Verbind elke linkerhelft met de rechterhelft die samen ${targetTotal} vormt.`,
            invullen: `Vul het ontbrekende getal in. Samen vormen de twee helften ${targetTotal}.`,
            knippen: `Knip de helften uit. Zoek de paren die samen ${targetTotal} vormen en plak ze bij elkaar.`
        };
        instruction.textContent = instructions[type];
        const content = document.createElement('div');
        content.className = 'werkblad-inhoud';
        page.appendChild(identity);
        page.appendChild(title);
        page.appendChild(instruction);
        page.appendChild(content);
        const pairs = getWorksheetPairs(targetTotal);

        if (type === 'zoeken' || type === 'knippen') {
            addScatteredHearts(content, pairs, type === 'knippen');
        } else if (type === 'verbinden') {
            addConnectingExercise(content, pairs);
        } else if (type === 'invullen') {
            addFillExercise(content, pairs, targetTotal);
        }
        return page;
    }

    function addScatteredHearts(content, pairs, cutVersion) {
        const heartElements = [];
        pairs.forEach(pair => {
            const rotation = Math.random() * 50 - 25;
            const leftHalf = createWorksheetHeart(pair[0], 'left-half', rotation);
            const rightHalf = createWorksheetHeart(pair[1], 'right-half', rotation);
            if (cutVersion) {
                [leftHalf, rightHalf].forEach(heart => {
                    const cutBox = document.createElement('div');
                    cutBox.className = 'knip-vak';
                    cutBox.appendChild(heart);
                    heartElements.push(cutBox);
                });
            } else {
                heartElements.push(leftHalf, rightHalf);
            }
        });
        heartElements.sort(() => Math.random() - 0.5);
        heartElements.forEach(heartEl => content.appendChild(heartEl));
    }

    function addConnectingExercise(content, pairs) {
        const leftColumn = document.createElement('div');
        const rightColumn = document.createElement('div');
        leftColumn.className = 'verbind-kolom';
        rightColumn.className = 'verbind-kolom';
        const leftHearts = pairs.map(pair => createWorksheetHeart(pair[0], 'left-half', 0)).sort(() => Math.random() - 0.5);
        const rightHearts = pairs.map(pair => createWorksheetHeart(pair[1], 'right-half', 0)).sort(() => Math.random() - 0.5);
        leftHearts.forEach(heart => leftColumn.appendChild(heart));
        rightHearts.forEach(heart => rightColumn.appendChild(heart));
        content.append(leftColumn, rightColumn);
    }

    function addFillExercise(content, pairs, targetTotal) {
        const exercises = [...pairs].sort(() => Math.random() - 0.5);
        exercises.forEach((pair, index) => {
            const missingLeft = index % 2 === 0;
            const card = document.createElement('div');
            card.className = 'invul-opgave';
            const hearts = document.createElement('div');
            hearts.className = 'invul-harten';
            hearts.append(
                createWorksheetHeart(missingLeft ? '' : pair[0], 'left-half', 0),
                createWorksheetHeart(missingLeft ? pair[1] : '', 'right-half', 0)
            );
            const equation = document.createElement('div');
            equation.className = 'invul-som';
            equation.textContent = `${missingLeft ? '____' : pair[0]} + ${missingLeft ? pair[1] : '____'} = ${targetTotal}`;
            card.append(hearts, equation);
            content.appendChild(card);
        });
    }

    function createWorksheetHeart(number, side, rotation) {
        const heartEl = document.createElement('div');
        heartEl.className = `werkblad-hart ${side}`;
        heartEl.style.transform = `rotate(${rotation}deg) scale(0.9)`;
        const img = document.createElement('img');
        img.src = (side === 'left-half') ? '../harten_afbeeldingen/hart01_wit.png' : '../harten_afbeeldingen/hart02_wit.png';
        const span = document.createElement('span');
        span.textContent = number;
        heartEl.appendChild(img);
        heartEl.appendChild(span);
        return heartEl;
    }

  function rnd(a,b){return Math.floor(Math.random()*(b-a+1))+a;}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  return {createWorksheetPage,rnd,shuffle};
})();