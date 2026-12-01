import {GameState} from "../gameState.js";
import {OpenEnd} from "../openEnd.js";
import * as model from '../model4.js';
import * as mocks from './mocks.js';

test('GameState constructor', () => {
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    mocks.populateMockScreen(gameState);
    expect(gameState.mycelia[0].name).toBe("primary");
    expect(gameState.screen[250][150].mycelium).toBe("primary");
    expect(gameState.delay).toEqual(100);
    expect(gameState.dragover).toBeUndefined();
    expect(gameState.backgroundCanvas.tagName).toBe("CANVAS");
    expect(gameState.backgroundCtx).toBeInstanceOf(CanvasRenderingContext2D);
    expect(gameState.pause).toBe(false);
});

test('Validation of mycelia on GameState', () => {
    const canvas = document.createElement('canvas');
    const badMycelias = [
        "string",
        1234,
        [1, 2, 3],
        {something: "anything"},
        [{something: "anything"}]];
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    badMycelias.forEach(badMycelia => {
        expect(() => {gameState.mycelia = badMycelia}).toThrow(new Error('Invalid mycelia on GameState'));
    });
    expect(() => {new GameState(
        badMycelias[4],
        100,
        canvas)}).toThrow(new Error('Invalid mycelia on GameState'));
});

test('Validation of screen on GameState', () => {
    const canvas = document.createElement('canvas');
    let gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    expect(() => {gameState.screen[10][10] = {something: "anything"}}).toThrow(new Error('Invalid screen on GameState'));
    expect(() => {gameState.screen[10][10] = {mycelium: 12}}).toThrow(new Error('Invalid screen on GameState'));
    expect(() => {gameState.screen[10][10] = 1234}).toThrow(new Error('Invalid screen on GameState'));
});

test('Validation of delay on GameState', () => {
    const canvas = document.createElement('canvas');
    const badDelays = [
        "string",
        -10,
        0,
        [1, 2, 3],
        {something: "anything"}];
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    badDelays.forEach(badDelay => {
        expect(() => {gameState.delay = badDelay}).toThrow(new Error('Invalid delay on GameState'));
    });
    expect(() => {new GameState(
        [mocks.createMockMycelium()],
        badDelays[2],
        canvas)}).toThrow(new Error('Invalid delay on GameState'));
});

test ('Validation of dragOver on GameState', () => {
    const canvas = document.createElement('canvas');
    const badDragOvers = [
        10,
        [1, 2, 3],
        {something: "anything"}];
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    badDragOvers.forEach(badDragOver=> {
        expect(() => {gameState.dragOver = badDragOver}).toThrow(new Error('Invalid dragOver on GameState'));
    });
});

test ('Validation of backgroundCanvas on GameState', () => {
    const badBackgroundCanvases = [
        "string",
        10,
        [1, 2, 3],
        {something: "anything"}];
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    badBackgroundCanvases.forEach(badBackgroundCanvas => {
        expect(() => {gameState.backgroundCanvas = badBackgroundCanvas}).toThrow(new Error('Invalid backgroundCanvas on GameState'));
    });
    expect(() => {new GameState(
        [mocks.createMockMycelium()],
        100,
        badBackgroundCanvases[3])}).toThrow(new Error('Invalid backgroundCanvas on GameState'));
});

test ('Validation of pause on GameState', () => {
    const badPauses = [
        "string",
        10,
        [1, 2, 3],
        {something: "anything"}];
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    badPauses.forEach(badPause => {
        expect(() => {gameState.pause = badPause}).toThrow(new Error('Invalid pause on GameState'));
    });
});

test ('findMyceliumByName returns mycelium object with given name', () => {
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    const mycelium2 = mocks.createMockMycelium();
    const mycelium3 = mocks.createMockMycelium();
    mycelium2.name = 'secondary';
    mycelium3.name = 'tertiary';
    gameState.mycelia.push(mycelium2, mycelium3);
    expect(gameState.findMyceliumByName('secondary')).toEqual(mycelium2);
    expect(gameState.findMyceliumByName('anything')).toBeUndefined();
});

test ('drawStartingMycelia populates screen array', () => {
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    gameState.drawStartingMycelia();
    let x = gameState.mycelia[0].startPosn.xposn;
    let y = gameState.mycelia[0].startPosn.yposn;
    expect(gameState.screen[x][y].mycelium).toBe("primary");
    gameState.mycelia[0].openEnds.forEach(openEnd => { 
        x = openEnd.xposn;
        y = openEnd.yposn;
        expect(gameState.screen[x][y].mycelium).toBe("primary");
    });
});

test ('randomiseStartingMycelia randomises mycelia params', () => {
    const gameState = mocks.createMockGameState([]);
    gameState.randomiseStartingMycelia(mocks.fiveMockMyceliaParams());
    expect(gameState.mycelia.length).toBeGreaterThan(1);
    expect(gameState.mycelia.length).toBeLessThan(6);
    let xposns = [];
    let yposns = [];
    gameState.mycelia.forEach(mycelium => {
        expect(mycelium.startPosn.xposn).toBeGreaterThan(99);
        expect(mycelium.startPosn.xposn).toBeLessThan(1101);
        expect(mycelium.startPosn.yposn).toBeGreaterThan(99);
        expect(mycelium.startPosn.yposn).toBeLessThan(600);
        xposns.push(mycelium.startPosn.xposn);
        yposns.push(mycelium.startPosn.yposn);
    });
    // 2 issues with code below: 1 - we only want EITHER x or y coord to need to
    // be more than 100 apart or I'm going to run out of space (esp if the
    // background blobs have similar rules. 2 - very similar code is required in
    // randomiseStartingMycelia to actually produce appropraite xposns and
    // yposns - so are we just testing one piece of code with an identical
    // piece? Can we find a way to inject good and bad results in to test...? To
    // achieve this may need to pull out the comparison code into separate
    // function so I can throw fixed good and bad values at it...
    //order xposns and yposns in ascending order
    xposns.sort(function(a,b) {return a-b});
    yposns.sort(function(a,b) {return a-b});
    for (let i=1; i<xposns.length; i++) {
        expect(xposns[i] - xposns[i-1]).toBeGreaterThan(99);
        expect(yposns[i] - yposns[i-1]).toBeGreaterThan(99);
    }
    //still need to write testing for randomised openEnds... once I've decided
    //on the rules governing that
});

test ('lastMyceliaWellSpaced returns true if last mycelia starting position spaced out', () => {
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    let newMycelium = mocks.createMockMycelium();
    newMycelium.startPosn = {xposn: 300, yposn: 300};
    gameState.mycelia.push(newMycelium);
    expect(gameState.lastMyceliaWellSpaced()).toBe(true);
    gameState.mycelia.pop();
    newMycelium.startPosn = {xposn: 200, yposn: 150};
    gameState.mycelia.push(newMycelium);
    expect(gameState.lastMyceliaWellSpaced()).toBe(false);
});
    
test('run on gameState creates new OpenEnds if not paused', () => {
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    gameState.drawStartingMycelia();
    gameState.pause = true;
    const screen = gameState.screen;
    const mycelium = gameState.mycelia[0];
    mycelium.growthTypeProb = {bigger: 40, split: 0, nothing: 0};
    mycelium.growthDirProb = {"0": 0, "1": 0, "2": 120, "3": 0, "4": 0};
    gameState.run();
    let expectedFirstOpenEnd = new OpenEnd(250,148,0);
    expect(mycelium.openEnds[0].yposn).toEqual(expectedFirstOpenEnd.yposn);
    gameState.pause = false;
    setTimeout(() => {expect(mycelium.openEnds[0].yposn).toBeGreaterThan(expectedFirstOpenEnd.yposn);}, (gameState.delay * 2));
});
