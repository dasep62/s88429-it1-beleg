"use strict";

let email = "derton@test.com";
let password ="12345";
let type = '';

//let p, v, m;
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM fully loaded and parsed');
    let i = new IndexPage();
    
});

class IndexPage {
    
    constructor(){
        document.getElementsByTagName("main")[0].innerHTML =`
        <div id="boo">Choose one of categories</div>
        <br/>
        <div id="category">
            <button id="webtec">Internet-/ Webtechnologien</button>
            <button id="mathe">Mathe</button>
            <button id="musik">Musik. Noten</button>
            <button id="extern">External Quizzes</button>
        </div>`
        this.setHandler();
        this.quiz_template = `
        <progress id="progressbar" value="0" max="1"> 0%</progress>
        <div id="boo">Aufgabe</div>
        <br/>
        <div id="answer">
            <button id="A">A</button>
            <button id="B">B</button>
            <button id="C">C</button>
            <button id="D">D</button>
        </div>
        <p id="text">Wähle die passende Antwort!</p>
        <button id="start">Start</button>
        `;
    }

    setHandler() {
        // use capture false -> bubbling (von unten nach oben aufsteigend)
        // this soll auf Objekt zeigen -> bind (this)
        document.getElementById("webtec").addEventListener("click", this.webtec.bind(this), false);
        document.getElementById("mathe").addEventListener("click", this.mathe.bind(this), false);
        document.getElementById("musik").addEventListener("click", this.musik.bind(this), false);
        document.getElementById("extern").addEventListener("click", this.external.bind(this), false);
    }

    webtec(){
        this.loadquesttemplate("quiz_webprog.json");
    }

    mathe(){
        this.loadquesttemplate("quiz_math.json");
    }

    musik(){
        this.loadquesttemplate("quiz_notes.json");
    }

    external(){
        document.getElementsByTagName("main")[0].innerHTML = this.quiz_template;
        type = "extern";
        let m = new ModelExtern(); //the only difference!
        let p = new Presenter(type);
        let v = new View(p);
        
        p.setModelAndView(m, v);
    }

    loadquesttemplate(quiz){
        //change whats in <main> -> problem, need to set handler after changes in <main>
        //or make separate page for each category and simply redirect to next page instead of changing html contents
        document.getElementsByTagName("main")[0].innerHTML = this.quiz_template;
        
        if (quiz === "quiz_notes.json"){
            type = "music";
        } else if (quiz === "quiz_math.json"){
            type = "math";
        } else {
            type = "webprog";
        }
        let m = new Model(quiz);
        let p = new Presenter(type);
        let v = new View(p);
        
        p.setModelAndView(m, v);
        //p.setTask();
    }
}

// ############# Model ###########################################################################
class Model {
    
    constructor(quiz) {
        if(quiz == "custom"){
            return;
        }
        this.resolve_quiz_url(quiz)
    }
    
    async resolve_quiz_url(quiz) {
        try {
            //await
            const res = await fetch("quizzes/" + quiz); // ,{ cache: 'no-store' }, 
            // next line will only execute when above fetch is complete
            const json = await res.json(); //resolve promise!
            this.quiz_array = json;
            this.shuffle(this.quiz_array);
        } catch (e) {
            console.log("Err ",e)
        }
    }

    // Holt eine Frage aus dem Array, zufällig ausgewählt oder vom Server
    getTask(nr) {
        this.curr_quiz = this.quiz_array[nr]; //sets objects variable
        this.return_quiz = structuredClone(this.curr_quiz); //without clone -> reference
        console.log("return " + this.return_quiz.options);
        this.shuffle(this.return_quiz.options);
        console.log("current " + this.curr_quiz);
        console.log("return " + this.return_quiz.options);
        return this.return_quiz;  // Aufgabe + Lösungen
    }

    getLength(){
        return this.quiz_array.length;
    }

    checkAnswer(ans) {
        for (let i = 0; i < this.return_quiz.options.length; i++){
            if (this.return_quiz.options[i] == this.curr_quiz.options[0]){
                return i;
            }
        }
        return -1;
    }

    shuffle(array) {
        let currentIndex = array.length;

        // While there remain elements to shuffle...
        while (currentIndex != 0) {

            // Pick a remaining element...
            let randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;

            // And swap it with the current element.
            [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
        }
    }
}
// \\\\\\\\\\\\\ Model 2 \\\ testing \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

class ModelExtern {
    
    constructor() {
        //curl -X GET --user derton@test.com:12345 https://idefix.informatik.htw-dresden.de:8888/api/quizzes/59

        this.quiz_array = [];
        this.quiz_ids = [];
        this.curr_quiz_nr = 0;
        this.getQuestions();
        //this.getArray();
        
    }

    async getQuestions(){
        await fetch("quizzes/" + "quiz_ids.json", { cache: 'no-store'}) //get valid ids
            .then(response => response.json())
            .then(json => this.quiz_ids=json);
        console.log("ids: " + this.quiz_ids);
        this.getArray();
    }

    //make array from server
    async getArray(){
        let headers = new Headers();
        headers.set('Authorization', 'Basic ' + btoa(email + ":" + password));

        //changed from for-loop to promiseAll. beware that the questions themselves will be in wrong order
        let urlBase = "https://idefix.informatik.htw-dresden.de:8888/api/quizzes/";
        const fetchPromises = this.quiz_ids.map((quizId) => {
            const url = urlBase + quizId;
            console.log("url: " + url);

            return fetch(url, {
                method: 'GET',
                headers: headers,
                signal: AbortSignal.timeout(5000)
            })
            .then(response => response.json())
            .then(json => {
                this.quiz_array.push(json);
                console.log(json);
            })
            .catch(err => {
                if (err.name === "TimeoutError") {
                    console.error("Timeout, server is unreachable?");
                } else {
                    console.error("Unknown Error while fetching", err);
                }
            });
        });
        // Run all fetches concurrently
        await Promise.all(fetchPromises);
    }
    
    // Holt eine Frage vom array
    getTask(nr) {
        this.curr_quiz_nr = this.quiz_array[nr].id; //need to get quiz id from the quiz itself because of change to Promise.all() in getArray()
        this.curr_quiz = this.quiz_array[nr]; //sets objects variable
        var return_quiz = structuredClone(this.curr_quiz); //without clone -> reference
        
        this.answer_map = new Map(); //saving in map to keep eye on which answer is correct
        this.getAnswers();
        return return_quiz;  // Aufgabe
    }

    getLength(){
        return this.quiz_array.length;
    }

    checkAnswer(ans) {
        //problem?: there is no good way to acquire answer in one request, if the proposed answer is incorrect.
        console.log("Given ans: " + ans);
        if (this.answer_map.get(ans).success == true){
            return ans;
        }
        return -1;
    }

    async getAnswers(){ //moved to getTask() from checkAnswer()
        let headers = new Headers();
        headers.set('Authorization', 'Basic ' + btoa(email + ":" + password));
        headers.append('Accept', 'application/json');
        headers.append('Content-Type', 'application/json');
        let baseUrl = 'https://idefix.informatik.htw-dresden.de:8888/api/quizzes/';
        const answerPromises = [];
        for (let ans = 0; ans < 4; ans++) {
            const url = baseUrl + Number(this.curr_quiz_nr) + '/solve';
            const body = JSON.stringify([ans]);

            const promise = fetch(url, { method: 'POST', headers: headers, body: body })
                .then(response => response.json())
                .then(answer => {
                    this.answer_map.set(ans, answer);
                    console.log("answer_map:", answer, ans);
                    return answer;
                })
                .catch(err => console.error("Error fetching answer", ans, err));
            answerPromises.push(promise);
        }
        
        await Promise.all(answerPromises);
    }
}


// ############ Controller ########################################################################
class Presenter {
    constructor(type) {
        this.anr = 0;
        this.correctamount = 0
        this.incorrectamount = 0;
        this.type = type;
    }

    setModelAndView(m, v) {
        this.m = m;
        this.v = v;
    }

     // Holt eine neue Frage aus dem Model und setzt die View
    setTask() {
        this.v.changeProgressBar();
        this.v.changeStartButton("Next");
        this.v.deactivateStartButton();
        if (this.anr == this.m.getLength()){
            this.v.showTheEnd();
            return;
        }
        if (this.anr == this.m.getLength()-1){
            this.v.changeStartButton("End");
        }

        console.log(this.anr);
        let frag = this.m.getTask(this.anr);
        View.renderText(frag.text, this.type);
        for (let i = 0; i < 4; i++) {
            let wert = frag.options[i]; //answers from
            let pos = i;
            View.inscribeButtons(i, wert, pos); // Tasten beschriften -> View -> Antworten
        }
        
        this.anr += 1;
        
    }

    // Prüft die Antwort durch model, aktualisiert Statistik und setzt die View
    //answer is passer to model, but important only to second model
    checkAnswer(answer) {
        let answerres = 0;
        if ( this.m.checkAnswer(answer) == answer){
            console.log("Correct!");
            answerres = 1;
        } else {
            console.log("Incorrect! " + this.m.checkAnswer(answer) + ", " + answer);
            answerres = -1;
        }
        if (answerres == 1){
            this.correctamount += answerres;
        } else {
            this.incorrectamount +=answerres;
        }
        for (let i = 0; i < 4; i++) {
            View.markButtonsAnswers(i, this.m.checkAnswer(i) == i ? "correct" : "incorrect");
        }
        this.v.activateStartButton();
    }
}

// ##################### View #####################################################################
class View {
    constructor(p) {
        this.p = p;  // Presenter
        this.questions_compl = -1;
        this.setHandler();
    }

    setHandler() {
        // use capture false -> bubbling (von unten nach oben aufsteigend)
        // this soll auf Objekt zeigen -> bind (this)
                
        document.getElementById("answer").addEventListener("click", this.checkEvent.bind(this), false);
        document.getElementById("start").addEventListener("click", this.start.bind(this), false);
    }

    start() {
        this.p.setTask();
    }

    static inscribeButtons(i, text, pos) {
        document.querySelectorAll("#answer > *")[i].classList.remove("correct");
        document.querySelectorAll("#answer > *")[i].classList.remove("incorrect");
        document.querySelectorAll("#answer > *")[i].textContent = text;
        document.querySelectorAll("#answer > *")[i].setAttribute("number", pos);
    }

    static markButtonsAnswers(i, correctness){
        document.querySelectorAll("#answer > *")[i].classList.remove("correct");
        document.querySelectorAll("#answer > *")[i].classList.remove("incorrect");
        document.querySelectorAll("#answer > *")[i].classList.add(correctness);
        document.querySelectorAll("#answer > *")[i].removeAttribute("number", i);
    }

    checkEvent(event) {
        console.log(event.type);
        if (event.target.nodeName === "BUTTON" && event.target.attributes.getNamedItem("number") != null) {
            this.p.checkAnswer(Number(event.target.attributes.getNamedItem("number").value));
        }
    }

    static renderMath(){
        renderMathInElement(
            document.getElementById("boo"),
            {
                delimiters: [
                    {left: "$$", right: "$$", display: true},
                    {left: "\\[", right: "\\]", display: true},
                    {left: "$", right: "$", display: false},
                    {left: "\\(", right: "\\)", display: false}
                ]
            }
        );
    }

    static renderMusic(text){
        window.ABCJS.renderAbc("special", text);
    }

    static renderText(text, type) {
        //this.clearElement("boo");
        let p;
        if(p = document.getElementById("special")){
            p.textContent =text;
        } else {
            let div = document.getElementById("boo");
            div.innerHTML = "";
            p = document.createElement("div");
            p.setAttribute("id", "special");
            div.appendChild(p);
        }
        if(type === "music"){
            this.renderMusic(text);
        } else {
            p.innerHTML = text;
            this.renderMath();
        }
        
    }

    changeProgressBar(){
        const bar = document.getElementById("progressbar");
        this.questions_compl += 1;
        bar.setAttribute("value", this.questions_compl);
        bar.setAttribute("max", this.p.m.getLength());
    }

    changeStartButton(text){
        const button = document.getElementById("start");
        button.textContent = text;
    }

    activateStartButton(){
        const button = document.getElementById("start");
        button.disabled = false;
    }

    deactivateStartButton(){
        const button = document.getElementById("start");
        button.disabled = true;
    }

    showTheEnd(){
        const mainElement = document.getElementsByTagName("main")[0];
        mainElement.innerHTML = "";

        const pStats = document.createElement("h1");
        const newContent = document.createTextNode("Statistics");
        pStats.appendChild(newContent);

        let incoramountpos = -this.p.incorrectamount;
        let total = this.p.correctamount + incoramountpos;

        const pTotal = document.createElement("p");
        const textTotal = document.createTextNode("Total: " + (total));
        pTotal.appendChild(textTotal);
        const pCorrect = document.createElement("p");
        const textCorrect = document.createTextNode("Correct: " + this.p.correctamount);
        pCorrect.appendChild(textCorrect);
        const pIncorrect = document.createElement("p");
        const textIncorrect = document.createTextNode("Incorrect: " + incoramountpos);
        pIncorrect.appendChild(textIncorrect);

        //there is no point in saving for extern quizzes points, since questions/amount there can be different
        const pHiScore = document.createElement("p");
        if (type!="extern"){
            View.sendScore(type, this.p.correctamount); 
            pHiScore.setAttribute("id", "HiScore");
        }

        const pPerc = document.createElement("p");
        const textPerc = document.createTextNode("Percentage: " + (Math.round(this.p.correctamount/total*100)) + "%");
        pPerc.appendChild(textPerc);

        mainElement.appendChild(pStats);
        mainElement.appendChild(pTotal);
        mainElement.appendChild(pCorrect);
        mainElement.appendChild(pIncorrect);
        if (type !="extern"){mainElement.appendChild(pHiScore);}
        mainElement.appendChild(pPerc);

    }

    //save by type-Score
    //get the highes amoung this type...
    //sending per ajax the data to php
    //chained getScore here, since it would get old hiScore
    static sendScore(type, score){
        var dataToSend = "type=" + encodeURIComponent(type)+"&score=" + encodeURIComponent(score);
        var xhr = new XMLHttpRequest();
        xhr.open("POST", "postValue.php", true);
        xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
        xhr.onreadystatechange = function(){
            if (xhr.readyState == 4 && xhr.status === 200){
                if(xhr.responseText == ""){ //for some reason it triggers 2 times, with first time being empty
                }
                console.log("XHR Response to Post: " + xhr.responseText);
                View.getScore(type);
            } else {
                console.log("Error: " + xhr.status);
            }
        };
        xhr.send(dataToSend);
    }

    static getScore(type){
        const xhr = new XMLHttpRequest();
        xhr.open("GET", "getValue.php?type="+type);
        xhr.onreadystatechange = function(){
            if (xhr.readyState == 4 && xhr.status === 200){
                console.log("XHR Response to Get: " + xhr.responseText);
                let pHiScore = document.getElementById("HiScore");
                pHiScore.innerHTML = "HiScore: " + JSON.parse(xhr.responseText).hiScore[0].points;
            } else {
                console.log("Error: " + xhr.status);
            }
        };
        xhr.send();
        
    }
}

function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', {scope: './'})
    .then(reg => console.log('Service Worker registriert: ', reg))
    .catch(err => console.log('Registrierung fehlgeschlagen: ', err));
} else {
    console.log('keine Browserunterstützung für Service Wroker!');
}
