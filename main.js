/* Main game file: main.js */
/* Game: [Your Game Name Here] */
/* Authors: [Your Name(s) Here] */
/* Description: [Short description of your game here] */
/* Citations: [List any resources, libraries, tutorials, etc you used here] */
/* AI Use: describe what you asked, what it gave you, and what you changed. */
/* Mark AI-generated sections: // AI-generated: ... // end AI-generated   */

import "./style.css";
import { GameInterface } from 'simple-canvas-library';

let gi = new GameInterface();


/* --- STATE ------------------------------------------------------------ */

let infectionRate = 0.5;
let population = [];
let populationSize = 100;
let maxCohorts = 3;
let minFamilySize = 1;
let maxFamilySize = 7;
let roundCount = 0;
let infectedPerRound = [1];


/* --- COORDINATE HELPER ------------------------------------------------
 *
 * Positions in your simulation are "percent coordinates": x and y
 * run from 0 to 100, where (0,0) is the top-left of any region.
 * percentToPixels() converts those to actual canvas pixels for a
 * given bounds object: { top, bottom, left, right }
 *
 * Examples (bounds = { top:0, bottom:400, left:0, right:800 }):
 *   percentToPixels(  0,   0, bounds) --> { x:   0, y:   0 }
 *   percentToPixels(100, 100, bounds) --> { x: 800, y: 400 }
 *   percentToPixels( 50,  50, bounds) --> { x: 400, y: 200 }
 *
 * @param {number} x
 * @param {number} y
 * @param {{top:number, bottom:number, left:number, right:number}} bounds
 * @returns {{x:number, y:number}}
 */
function percentToPixels(x, y, bounds) {
  return {
    x: bounds.left + (x / 100) * (bounds.right - bounds.left),
    y: bounds.top + (y / 100) * (bounds.bottom - bounds.top),
  };
}


/* --- DRAWING: SIMULATION ----------------------------------------------
 *
 * Draw your agents inside the simulation area.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {{top:number, bottom:number, left:number, right:number}} bounds
 * @param {number} elapsed - ms since simulation started
 */
function drawSimulation(ctx, bounds, elapsed) {

  // Draw a border around the simulation area...
  let topLeft = percentToPixels(0, 0, bounds);
  let bottomRight = percentToPixels(100, 100, bounds);
  ctx.strokeStyle = 'orange';
  ctx.lineWidth = 2;
  ctx.strokeRect(topLeft.x, topLeft.y,
    bottomRight.x - topLeft.x,
    bottomRight.y - topLeft.y);

  // Example: utility function to draw a person as a circle
  function drawPerson(person) {
    let { x, y } = percentToPixels(person.x, person.y, bounds);
    if (person.infected) {
      ctx.fillStyle = 'red';
    } else if (person.immune) {
      ctx.fillStyle = 'purple';
    } else {
      ctx.fillStyle = 'green';
    }
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFamilyConnection(person1, person2) {
    if (person1.family === person2.family) {
      let { x: x1, y: y1 } = percentToPixels(person1.x, person1.y, bounds);
      let { x: x2, y: y2 } = percentToPixels(person2.x, person2.y, bounds);
      ctx.strokeStyle = 'pink';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  function drawCohortConnections(cohort) {
    for (let i = 0; i < cohort.length; i++) {
      for (let j = i + 1; j < cohort.length; j++) {
        let person1 = cohort[i];
        let person2 = cohort[j];
        let { x: x1, y: y1 } = percentToPixels(person1.x, person1.y, bounds);
        let { x: x2, y: y2 } = percentToPixels(person2.x, person2.y, bounds);
        ctx.strokeStyle = 'grey';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
  }

  // Now we draw some people...
  // (in your real code you'll replace this with a loop)
  // like...

  for (let c of cohorts) {
    drawCohortConnections(c);
  }

  // for (let person of population) {...}  
  let lastPerson = null;
  for (let person of population) {
    if (lastPerson) {
      drawFamilyConnection(person, lastPerson);
    }
    lastPerson = person;
  }

  for (let p of population) {
    if (!p.infected) {
      drawPerson(p);
    }
  }
  for (let p of population) {
    if (p.infected) {
      drawPerson(p);
    }
  }




}


/* --- DRAWING: GRAPH ---------------------------------------------------
 *
 * Draw a bar chart in the graph area.
 * data[] is a list of values (e.g. infectedPerRound).
 * dataMax is the largest possible value (e.g. population.length).
 *
 * This is a good CREATE task candidate -- try calling it with
 * fake data to see how changing the arguments changes the output.
 *
 * @param {number[]} data
 * @param {number} dataMax
 * @param {CanvasRenderingContext2D} ctx
 * @param {{top:number, bottom:number, left:number, right:number}} bounds
 */
function drawGraph(ctx, bounds) {

  // Axes
  let topLeft = percentToPixels(0, 0, bounds);
  let bottomLeft = percentToPixels(0, 100, bounds);
  let bottomRight = percentToPixels(100, 100, bounds);
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(topLeft.x, topLeft.y);
  ctx.lineTo(bottomLeft.x, bottomLeft.y);
  ctx.lineTo(bottomRight.x, bottomRight.y);
  ctx.stroke();

  // YOUR CODE HERE
  // Hint: let pct = (data[i] / dataMax) * 100;
  let nBars = Math.max(20, infectedPerRound.length);
  let barWidth = 100 / nBars;
  for (let i = 0; i < infectedPerRound.length; i++) {
    let pct = (infectedPerRound[i] / population.length) * 100;
    let barHeight = (pct / 100) * (bounds.bottom - bounds.top);
    let x = bounds.left + i * barWidth * (bounds.right - bounds.left) / 100;
    let y = bounds.bottom - barHeight;
    ctx.fillStyle = 'red';
    ctx.fillRect(x, y, barWidth * (bounds.right - bounds.left) / 100, barHeight);
    // Add label over rectangle
    ctx.fillStyle = 'white';
    ctx.font = '10pt sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(infectedPerRound[i], x + (barWidth * (bounds.right - bounds.left) / 200), y - 5);
  }

}


/* --- DRAWING: HUD -----------------------------------------------------
 *
 * Optional text overlay. Delete if you don't need it.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 */
function drawHUD(ctx, width, height) {

  // YOUR CODE HERE
  ctx.textAlign = 'left';
  ctx.fillStyle = 'white';
  ctx.strokeStyle = 'red';
  let text = `Simulation - Infection Rate: ${infectionRate.toFixed(2)}`;
  ctx.font = '16pt sans-serif';
  ctx.strokeText(text, 15, 25);
  ctx.fillText(text, 15, 25);

}


/* --- REGISTERED DRAWING CALLBACKS -------------------------------------
 * You shouldn't need to change these.
 * Adjust the bounds values if you want to resize the regions.
 */

gi.addDrawing(function ({ ctx, width, height, elapsed }) {
  let simBounds = {
    top: 30,
    bottom: height / 2 - 10,
    left: 10,
    right: width - 10,
  };
  drawSimulation(ctx, simBounds, elapsed);
});

gi.addDrawing(function ({ ctx, width, height }) {
  let graphBounds = {
    top: height / 2 + 10,
    bottom: height - 50,
    left: 50,
    right: width - 50,
  };
  drawGraph(ctx, graphBounds);
});

gi.addDrawing(function ({ ctx, width, height }) {
  drawHUD(ctx, width, height);
});


/* --- SIMULATION LOGIC -------------------------------------------------
 *
 * Write functions to update your population each round.
 * Your CREATE task function must have a parameter that affects
 * its behavior, sequencing, selection (if/else), iteration (loop),
 * and an explicit call with arguments somewhere in your code.
 */

let cohorts = [];

function createPopulation(size, maxCohorts = 3, minFamilySize = 1, maxFamilySize = 7) {
  population = [];
  cohorts = [];
  roundCount = 0;
  infectedPerRound = [1];
  let currentFamily = 1;
  let currentFamilySize = 0;
  let currentFamilyCenter = { x: 50, y: 50 };
  let possibleCohorts = (maxCohorts * size) / 10;  // arbitrary number to  some cohorts
  for (let i = 0; i < possibleCohorts; i++) {
    cohorts.push([]);
  }
  for (let n = 0; n < size; n++) {
    if (currentFamilySize > minFamilySize) {
      let familySizes = maxFamilySize - minFamilySize;
      if (Math.random() < (1 / (maxFamilySize - minFamilySize)) || currentFamilySize >= maxFamilySize) {
        currentFamily++;
        currentFamilySize = 0;
        // Next family center is based on how far we are through...        
        let radius = (n / size) * 45;
        let angle = Math.random() * 2 * Math.PI;
        currentFamilyCenter = {
          x: 50 + radius * Math.cos(angle),
          y: 50 + radius * Math.sin(angle),
        };


      }
    }
    let nCohorts = Math.round(Math.random() * maxCohorts);  // arbitrary number to give some people cohorts
    let myCohorts = [];
    for (let i = 0; i < nCohorts; i++) {
      let cohort = Math.floor(Math.random() * possibleCohorts);
      myCohorts.push(cohort);
    }

    let person = {
      x: currentFamilyCenter.x - 5 + Math.random() * 10,
      y: currentFamilyCenter.y - 5 + Math.random() * 10,
      family: currentFamily,
      cohorts: myCohorts,
      infected: false,
    };
    for (let c of myCohorts) {
      let cohortList = cohorts[c];
      cohortList.push(person);
    }
    population.push(person);
    currentFamilySize++;
  }
  population[0].infected = true;  // seed the infection with one person
}

function doSimulationRound() {
  doFamilyInfections(population);
  for (let cohort of cohorts) {
    doCohortInfections(cohort);
  }
  let infectedCount = 0;
  for (let person of population) {
    if (person.exposed > 5) {
      person.infected = true;
      person.exposed = false;
    } else if (person.exposed) {
      person.exposed++;
    }
    if (person.infected) {
      infectedCount++;
    }
  }
  infectedPerRound.push(infectedCount);
  progressDisease(population);
}

function progressDisease(population) {
  for (let p of population) {
    if (p.infected) {
      // each round, you've got a chance of recovery
      if (Math.random() < 0.2) {
        p.infected = false;
        p.immune = true;
      }
    } else if (p.immune) {
      // each round, you've got a chance of losing immunity
      if (Math.random() < 0.01) {
        p.immune = false;
      }
    }
  }
}

function exposeGroup(group) {
  for (let person of group) {
    if (person.immune || person.infected) {
      continue;
    }
    if (Math.random() < infectionRate) {
      person.exposed = 1;
    }
  }
}

function doCohortInfections(cohort) {
  let infected = [];
  for (let p of cohort) {
    if (p.infected) {
      infected.push(p);
    }
  }
  for (let p of infected) {
    // Each infected person exposes two random cohort members
    let targets = [cohort[Math.floor(Math.random() * cohort.length)], cohort[Math.floor(Math.random() * cohort.length)]];
    exposeGroup(targets);
  }
}

function doFamilyInfections(population) {
  let currentFamily = [];
  let currentFamilyExposed = false;
  for (let person of population) {
    if (currentFamily.length && person.family === currentFamily[0].family) {
      if (person.infected) {
        currentFamilyExposed = true;
      }
      currentFamily.push(person);
    } else {
      // new family
      if (currentFamilyExposed) {
        // first, maybe expose last one
        exposeGroup(currentFamily);
      }
      // start a new family
      currentFamily = [person];
      currentFamilyExposed = person.infected;
    }
  }
  // now handle *last* family...
  if (currentFamilyExposed) {
    exposeGroup(currentFamily);
  }
}


createPopulation(100);
console.log('Made people', population, 'cohorts', cohorts);


/* --- CONTROLS --------------------------------------------------------- */

let topBar = gi.addTopBar();

topBar.addButton({
  text: 'Next Round',
  onclick: function () {
    doSimulationRound();
  }
});

topBar.addSlider({
  label: 'Infection Rate',
  min: 0, max: 1, step: 0.01,
  value: infectionRate,
  oninput: function (value) { infectionRate = value; }
});

topBar.addSlider({
  label: 'Initial Population',
  min: 16, max: 2048,
  oninput: function (value) {
    populationSize = value;
    createPopulation(value, maxCohorts, minFamilySize, maxFamilySize);
  }
});

topBar.addSlider({
  label: 'Max Cohorts',
  min: 0, max: 10,
  value: maxCohorts,
  oninput: function (value) {
    maxCohorts = value;
    createPopulation(populationSize, value, minFamilySize, maxFamilySize);
  }
});

topBar.addSlider({
  label: 'Min Family Size',
  min: 1, max: 10,
  value: minFamilySize,
  oninput: function (value) {
    minFamilySize = value;
    createPopulation(populationSize, maxCohorts, value, maxFamilySize);
  }
});

topBar.addSlider({
  label: 'Max Family Size',
  min: 1, max: 10,
  value: maxFamilySize,
  oninput: function (value) {
    maxFamilySize = value;
    createPopulation(populationSize, maxCohorts, minFamilySize, value);
  }
});



topBar.addButton({
  text: 'Reset',
  onclick: function () {
    createPopulation(populationSize, maxCohorts, minFamilySize, maxFamilySize);
  }
});


gi.run();