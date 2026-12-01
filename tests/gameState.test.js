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
    gameState.mycelia.forEach(mycelium => {
        expect(mycelium.startPosn.xposn).toBeGreaterThan(99);
        expect(mycelium.startPosn.xposn).toBeLessThan(1101);
        expect(mycelium.startPosn.yposn).toBeGreaterThan(99);
        expect(mycelium.startPosn.yposn).toBeLessThan(601);
    });
    //check that all mycelia starting position are at least 100 apart
    for (let i=0; i<gameState.mycelia.length-1; i++) {
        for (let j=i+1; j<gameState.mycelia.length; j++) {
            let dist = gameState.mycelia[i].distanceFrom(gameState.mycelia[j].startPosn);
            expect(dist).toBeGreaterThanOrEqual(100);
        }
    }
    //still need to write testing for randomised openEnds... once I've decided
    //on the rules governing that. Currently just checks there are no more than
    //8.
    for (let i=0; i<gameState.mycelia.length; i++) {
        expect(gameState.mycelia[i].openEnds.length).toBeLessThanOrEqual(8);
        expect(gameState.mycelia[i].openEnds.length).toBeGreaterThanOrEqual(1);
    }
});

test ('myceliumHasRoom returns true if mycelium starting position spaced out', () => {
    const gameState = mocks.createMockGameState([mocks.createMockMycelium()]);
    let newMycelium = mocks.createMockMycelium();
    newMycelium.startPosn = {xposn: 300, yposn: 300};
    expect(gameState.myceliumHasRoom(newMycelium.startPosn)).toBe(true);
    newMycelium.startPosn = {xposn: 200, yposn: 150};
    expect(gameState.myceliumHasRoom(newMycelium.startPosn)).toBe(false);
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
