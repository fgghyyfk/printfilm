// 以人教社电子教材的书号区分学制、版本和分册。同一知识点在不同版本中分别编排。
import {type LessonScene,sky,green,gold,red,cream,blue,wood,colors,range,pi} from './stage.ts'

import { angles, waves, cycles } from './trigonometry.ts'
import { exponents } from './exponents.ts'
import { functionsA, functionsB, zerosB, reciprocalSum } from './functions.ts'
import { greetings } from './jingGreetings.ts'
import { school } from './jingSchool.ts'
import { toys } from './jingToys.ts'
import { friendsJT } from './jingFace.ts'
import { drinks } from './jingFruit.ts'
import { food } from './jingFood.ts'
import { lettersJT } from './jingLetters.ts'
import { readA } from './jingReadA.ts'
import { readB } from './jingReadB.ts'
import { listeningJT,rhythms } from './jingListen.ts'
import { pepThree, jingThree } from './englishThree.ts'
import { signedNumbers } from './signedNumbers.ts'
import { rationalRules } from './rationalRules.ts'
import { powersPractice } from './powersPractice.ts'
import { placeValue } from './placeValue.ts'
import { algebraSix } from './algebraSix.ts'
import { polynomialSix } from './polynomialSix.ts'
import { spatialSix } from './spatialSix.ts'
import { segmentsSix } from './segmentsSix.ts'
import { anglesSix } from './anglesSix.ts'
import { stadiumSix } from './stadiumSix.ts'
import { reviewNumbers } from './reviewNumbers.ts'
import { reviewRules } from './reviewRules.ts'
import { reviewExpressions } from './reviewExpressions.ts'
import { reviewTerms } from './reviewTerms.ts'
import { reviewMeasures } from './reviewMeasures.ts'
import { reviewSpace } from './reviewSpace.ts'
import { fractionUpper } from './fractionUpper.ts'
import { circleUpper } from './circleUpper.ts'
import { volumeUpper } from './volumeUpper.ts'
import { percentUpper } from './percentUpper.ts'
import { ratioUpper } from './ratioUpper.ts'
import { fractionWorkshop } from './fractionWorkshop.ts'
import { perimeterWorkshop } from './perimeterWorkshop.ts'
import { areaWorkshop } from './areaWorkshop.ts'
import { volumeWorkshop } from './volumeWorkshop.ts'
import { percentWorkshop } from './percentWorkshop.ts'
import { ratioWorkshop,ratioReview } from './ratioWorkshop.ts'
import { schoolGames } from './schoolGames.ts'
import { fivePractice } from './fivePractice.ts'
import { tenPractice } from './tenPractice.ts'
import { solidPractice } from './solidPractice.ts'
import { twentyPractice } from './twentyPractice.ts'
import { makeTen } from './makeTen.ts'
import { reviewOne } from './reviewOne.ts'
import { positionWorkshop } from './positionWorkshop.ts'
import { productWorkshop } from './productWorkshop.ts'
import { quotientWorkshop } from './quotientWorkshop.ts'
import { negativeWorkshop } from './negativeWorkshop.ts'
import { roundWorkshop } from './roundWorkshop.ts'
import { sportsWorkshop } from './sportsWorkshop.ts'
import { rateWorkshop } from './rateWorkshop.ts'
import { changeWorkshop } from './changeWorkshop.ts'
import { cutoffWorkshop } from './cutoffWorkshop.ts'
import { waterWorkshop } from './waterWorkshop.ts'
import { linkWorkshop } from './linkWorkshop.ts'
import { nestWorkshop } from './nestWorkshop.ts'
import { setLabB } from './setLabB.ts'
import { vennLabB } from './vennLabB.ts'
import { conditionLabB } from './conditionLabB.ts'
import { equationLabB } from './equationLabB.ts'
import { systemLabB } from './systemLabB.ts'
import { orderLabB } from './orderLabB.ts'
import { signLabB } from './signLabB.ts'
import { meanLabB } from './meanLabB.ts'
import { mappingLabB } from './mappingLabB.ts'
import { slopeLabB } from './slopeLabB.ts'
import { symmetryLabB } from './symmetryLabB.ts'
import { zeroLabB } from './zeroLabB.ts'
import { modelLabB } from './modelLabB.ts'
import { appleLabB } from './appleLabB.ts'
import { identityRouteB } from './identityRouteB.ts'
import { crossProductsB } from './crossProductsB.ts'
import { cubeIdentityB } from './cubeIdentityB.ts'
import { citySightB } from './citySightB.ts'
import { vietaDerivationB } from './vietaDerivationB.ts'
import { rootSetsB } from './rootSetsB.ts'
import { grainHistoryB } from './grainHistoryB.ts'
import { circleSolveB } from './circleSolveB.ts'
import { planePracticeB } from './planePracticeB.ts'
import { doorAndMarketB } from './doorAndMarketB.ts'
import { identityPracticeB } from './identityPracticeB.ts'
import { frustumFunctionB } from './frustumFunctionB.ts'
import { domainOutputB } from './domainOutputB.ts'
import { representationB } from './representationB.ts'
import { functionWindowB } from './functionWindowB.ts'
import { verticalProbeB } from './verticalProbeB.ts'
import { compareInputsB } from './compareInputsB.ts'
import { campusTripB } from './campusTripB.ts'
import { shiftGraphB } from './shiftGraphB.ts'
import { orderScanB } from './orderScanB.ts'
import { slopeStepsB } from './slopeStepsB.ts'
import { changeRateB } from './changeRateB.ts'
import { monotonePracticeB } from './monotonePracticeB.ts'
import { turningPointB } from './turningPointB.ts'
import { reflectRuleB } from './reflectRuleB.ts'
import { mirrorOrderB } from './mirrorOrderB.ts'
import { parityPracticeB } from './parityPracticeB.ts'
import { parityProofB } from './parityProofB.ts'
import { functionPracticeB } from './functionPracticeB.ts'
import { functionPracticeBB } from './functionPracticeBB.ts'
import { lowestLineB } from './lowestLineB.ts'
import { zeroProfileB } from './zeroProfileB.ts'
import { rootCasesB } from './rootCasesB.ts'
import { continuousPathB } from './continuousPathB.ts'
import { halveB } from './halveB.ts'
import { orderedSearchB } from './orderedSearchB.ts'
import { readSignsB } from './readSignsB.ts'
import { zeroParameterB } from './zeroParameterB.ts'
import { solveZeroB } from './solveZeroB.ts'
import { classifyRootsB } from './classifyRootsB.ts'
import { rootConditionsB } from './rootConditionsB.ts'
import { meterModelB } from './meterModelB.ts'
import { fencedGroundB } from './fencedGroundB.ts'
import { sampleRatesB } from './sampleRatesB.ts'
import { marginalB } from './marginalB.ts'
import { appleReportB } from './appleReportB.ts'
import { incomeModelB } from './incomeModelB.ts'
import { modelPracticeB } from './modelPracticeB.ts'
import { functionHistoryB } from './functionHistoryB.ts'
import { functionMapB } from './functionMapB.ts'
import { separateRootsB } from './separateRootsB.ts'
import { powerProofB } from './powerProofB.ts'
import { reciprocalReviewB } from './reciprocalReviewB.ts'
import { setEntryB } from './setEntryB.ts'
import { numberFamiliesB } from './numberFamiliesB.ts'
import { describeSetB } from './describeSetB.ts'
import { intervalEntryB } from './intervalEntryB.ts'
import { setExercisesAOneB } from './setExercisesAOneB.ts'
import { membershipReviewB } from './membershipReviewB.ts'
import { inclusionReviewB } from './inclusionReviewB.ts'
import { subsetPracticeB } from './subsetPracticeB.ts'
import { joinReviewB } from './joinReviewB.ts'
import { complementReviewB } from './complementReviewB.ts'
import { joinPracticeB } from './joinPracticeB.ts'
import { setExercisesAB } from './setExercisesAB.ts'
import { setExercisesBB } from './setExercisesBB.ts'
import { setExercisesCB } from './setExercisesCB.ts'
import { truthReviewB } from './truthReviewB.ts'
import { quantifierReviewB } from './quantifierReviewB.ts'
import { truthPracticeB } from './truthPracticeB.ts'
import { truthExtensionB } from './truthExtensionB.ts'
import { negationReviewB } from './negationReviewB.ts'
import { negationPracticeB } from './negationPracticeB.ts'
import { conditionReviewB } from './conditionReviewB.ts'
import { equivalenceReviewB } from './equivalenceReviewB.ts'
import { logicExercisesAB } from './logicExercisesAB.ts'
import { logicExercisesBB } from './logicExercisesBB.ts'
import { chapterMapB } from './chapterMapB.ts'
import { chapterSetsB } from './chapterSetsB.ts'
import { tableSignsB } from './tableSignsB.ts'
import { choiceReviewB } from './choiceReviewB.ts'
import { paperBoundB } from './paperBoundB.ts'
import { boundPracticeB } from './boundPracticeB.ts'
import { intervalPracticeB } from './intervalPracticeB.ts'
import { meansProofB } from './meansProofB.ts'
import { quadraticSignsB } from './quadraticSignsB.ts'
import { roadIntervalsB } from './roadIntervalsB.ts'
import { reverseOrderB } from './reverseOrderB.ts'
import { orderProofB } from './orderProofB.ts'
import { reverseRootsB } from './reverseRootsB.ts'
import { forbiddenRootsB } from './forbiddenRootsB.ts'
import { factorBlocksB } from './factorBlocksB.ts'
import { eliminationReviewB } from './eliminationReviewB.ts'
import { degreeReviewB } from './degreeReviewB.ts'
import { polylineReviewB } from './polylineReviewB.ts'
import { reciprocalSetB } from './reciprocalSetB.ts'
import { minuteLabA } from './minuteLabA.ts'
import { coolingFitA } from './coolingFitA.ts'
import { composeBandsA } from './composeBandsA.ts'
import { tightBoundsA } from './tightBoundsA.ts'
import { closingSetsA } from './closingSetsA.ts'
import { shapeLogicA } from './shapeLogicA.ts'
import { logInverseA } from './logInverseA.ts'
import { logCheckA } from './logCheckA.ts'
import { plotControlsA } from './plotControlsA.ts'
import { quantifierCheckA } from './quantifierCheckA.ts'
import { solarYearA } from './solarYearA.ts'
import { finalLimitsA } from './finalLimitsA.ts'
import { finalPowersA } from './finalPowersA.ts'
import { finalSumsA } from './finalSumsA.ts'
import { finalWavesA } from './finalWavesA.ts'
import { finalRatiosA } from './finalRatiosA.ts'
import { angleSummaryA } from './angleSummaryA.ts'
import { sunDemandA } from './sunDemandA.ts'
import { waveUseA } from './waveUseA.ts'
import { tideA } from './tideA.ts'
import { vibrationA } from './vibrationA.ts'
import { waveMapA } from './waveMapA.ts'
import { cabinsA } from './cabinsA.ts'
import { waveMotionA } from './waveMotionA.ts'
import { waterWheelA } from './waterWheelA.ts'
import { angleExploreA } from './angleExploreA.ts'
import { identityA } from './identityA.ts'
import { angleReviewA } from './angleReviewA.ts'
import { sectorAreaA } from './sectorAreaA.ts'
import { halfAngleA } from './halfAngleA.ts'
import { doubleAngleA } from './doubleAngleA.ts'
import { recoverAngleA } from './recoverAngleA.ts'
import { sumAngleA } from './sumAngleA.ts'
import { chordProofA } from './chordProofA.ts'
import { waveSymmetryA } from './waveSymmetryA.ts'
import { waveScopeA } from './waveScopeA.ts'
import { waveReviewA } from './waveReviewA.ts'
import { tangentPracticeA } from './tangentPracticeA.ts'
import { tangentLabA } from './tangentLabA.ts'
import { waveExploreA } from './waveExploreA.ts'
import { waveBoundsA } from './waveBoundsA.ts'
import { periodLabA } from './periodLabA.ts'
import { waveDrawA } from './waveDrawA.ts'
import { angleCycleA } from './angleCycleA.ts'
import { quarterA } from './quarterA.ts'
import { mirrorAnglesA } from './mirrorAnglesA.ts'
import { celestialA } from './celestialA.ts'
import { ratioProofA } from './ratioProofA.ts'
import { ratioCasesA } from './ratioCasesA.ts'
import { ratioReviewA } from './ratioReviewA.ts'
import { identityPointA } from './identityPointA.ts'
import { trigSignsA } from './trigSignsA.ts'
import { unitPointA } from './unitPointA.ts'
import { clockGearA } from './clockGearA.ts'
import { sectorLabA } from './sectorLabA.ts'
import { arcPracticeA } from './arcPracticeA.ts'
import { radianScaleA } from './radianScaleA.ts'
import { anglesPracticeA } from './anglesPracticeA.ts'
import { directedA } from './directedA.ts'
import { projectReportA } from './projectReportA.ts'
import { chapterTeaA } from './chapterTeaA.ts'
import { chapterRelationsA } from './chapterRelationsA.ts'
import { chapterFourA } from './chapterFourA.ts'
import { modelProofA } from './modelProofA.ts'
import { modelLimitsA } from './modelLimitsA.ts'
import { zeroPracticeA } from './zeroPracticeA.ts'
import { modelCheckA } from './modelCheckA.ts'
import { comparePlansA } from './comparePlansA.ts'
import { modelDataA } from './modelDataA.ts'
import { equationHistoryA } from './equationHistoryA.ts'
import { bisectA } from './bisectA.ts'
import { zerosA } from './zerosA.ts'
import { growthReviewA } from './growthReviewA.ts'
import { logApplicationA } from './logApplicationA.ts'
import { growthCompareA } from './growthCompareA.ts'
import { logGraphA } from './logGraphA.ts'
import { logDomainA } from './logDomainA.ts'
import { logHistoryA } from './logHistoryA.ts'
import { logReviewA } from './logReviewA.ts'
import { logRulesA } from './logRulesA.ts'
import { logarithmA } from './logarithmA.ts'
import { expReviewA } from './expReviewA.ts'
import { expGraphA } from './expGraphA.ts'
import { radicalReviewA } from './radicalReviewA.ts'
import { radicalsA } from './radicalsA.ts'
import { growthModelA } from './growthModelA.ts'
import { powerReviewA } from './powerReviewA.ts'
import { exponentLawA } from './exponentLawA.ts'
import { rootPowerA } from './rootPowerA.ts'
import { readingFunctionA } from './readingFunctionA.ts'
import { powerPracticeA } from './powerPracticeA.ts'
import { changeRateA } from './changeRateA.ts'
import { reviewModelA } from './reviewModelA.ts'
import { reviewFunctionA } from './reviewFunctionA.ts'
import { reservoirA } from './reservoirA.ts'
import { symmetryA } from './symmetryA.ts'
import { monotoneA } from './monotoneA.ts'
import { matchPracticeA } from './matchPracticeA.ts'
import { domainPracticeA } from './domainPracticeA.ts'
import { stepModelA } from './stepModelA.ts'
import { compareRuleA } from './compareRuleA.ts'
import { readGraphA } from './readGraphA.ts'
import { mileageA } from './mileageA.ts'
import { variationA } from './variationA.ts'
import { mappingA } from './mappingA.ts'
import { reviewOneA } from './reviewOneA.ts'
import { witnessA } from './witnessA.ts'
import { parallelA } from './parallelA.ts'
import { intersectionA } from './intersectionA.ts'
import { subsetsA } from './subsetsA.ts'
import { membersA } from './membersA.ts'
import { reviewTwoA } from './reviewTwoA.ts'
import { signA } from './signA.ts'
import { foldA } from './foldA.ts'
import { orderProofA } from './orderProofA.ts'
import { quadraticA as quadraticPracticeA } from './quadraticA.ts'
import { meansA } from './meansA.ts'
import { orderingA } from './orderingA.ts'
import { quantifierA } from './quantifierA.ts'
import { criterionA } from './criterionA.ts'
import { combineA } from './combineA.ts'
import { relationA } from './relationA.ts'
import { elementsA } from './elementsA.ts'
import { compoundLabB } from './compoundLabB.ts'
import { reviewBoundsB } from './reviewBoundsB.ts'
import { reviewProofsB } from './reviewProofsB.ts'
import { reviewFunctionsB } from './reviewFunctionsB.ts'
import { reportLabB } from './reportLabB.ts'
import { reviewEquationsB } from './reviewEquationsB.ts'
import { reviewSetsB } from './reviewSetsB.ts'
import { gradeSix, fiveFour, fiveFourLower } from './gradeSix.ts'
import { inequalitiesA, inequalitiesB, quadraticA, quadraticB } from './inequalities.ts'
import { logicA, logicB, detailsA, detailsB } from './logic.ts'
import { writingOne, strokeTable, radicalTable } from './writingOne.ts'
import { pinyinReading } from './recognitionPinyin.ts'
import { autumnReading } from './recognitionAutumn.ts'
import { taleReading } from './recognitionTales.ts'
import { gardenFive } from './gardenFive.ts'
import { gardenSix } from './gardenSix.ts'
import { gardenSeven } from './gardenSeven.ts'
import { gardenEight } from './gardenEight.ts'
import { sounds } from './pinyinTable.ts'
import { gardenPractice } from './gardenPractice.ts'
import { readAutumn } from './readAutumn.ts'
import { readCharacters } from './readCharacters.ts'
import { readMoon } from './readMoon.ts'
import { readTails } from './readTails.ts'
import { readFirst } from './readFirst.ts'
import { readPinyin,compoundTones } from './readPinyin.ts'
import { writePinyin } from './writePinyin.ts'
import { blend2 } from './blend2.ts'
import { blend3 } from './blend3.ts'
import { blend4 } from './blend4.ts'
import { zooWords } from './pepZoo.ts'
import { gardenWords } from './pepGarden.ts'
import { colourWords } from './pepColour.ts'
import { numberWords } from './pepNumbers.ts'
import { pepGreetings } from './pepGreetings.ts'
import { pepCommands } from './pepCommands.ts'
import { pepProjectTalk } from './pepProjectTalk.ts'
import { pepSoundPairs } from './pepSoundPairs.ts'
import { pepReadAlong } from './pepReadAlong.ts'
import { pepVisit } from './pepVisit.ts'
import { pepBlend } from './pepBlend.ts'
import { jingMeet } from './jingMeet.ts'
import { jingMatch } from './jingMatch.ts'
import { jingLook } from './jingLook.ts'
import { jingDine } from './jingDine.ts'
import { jingComplete } from './jingComplete.ts'
import { jingDialogue } from './jingDialogue.ts'
import { jingPlay } from './jingPlay.ts'
import { jingTable } from './jingTable.ts'
import { jingSort } from './jingSort.ts'
import { jingStory } from './jingStory.ts'
import { friends, families } from './pepPeople.ts'
import { storiesA } from './pepStories.ts'
import { storiesB } from './pepStoriesB.ts'
import { listening } from './pepListening.ts'
import { abcThree } from './abc.ts'
import { gardens } from './gardensOne.ts'
import { readingOne } from './recognitionOne.ts'
import { chineseOne } from './chineseOne.ts'
import { planePictures,planePuzzles } from './planePictures.ts'
import { hundredPictures } from './hundredPictures.ts'
import { numberRoutes,comparePictures } from './numberRoutes.ts'
import { mentalPictures } from './mentalPictures.ts'
import { writtenPictures } from './writtenPictures.ts'
import { writtenChecks } from './writtenChecks.ts'
import { relationChecks } from './relationChecks.ts'
import { shopChecks } from './shopChecks.ts'
import { reviewTable } from './reviewTable.ts'
import { reviewCounts } from './reviewCounts.ts'
import { reviewSale } from './reviewSale.ts'
import { reviewShapes } from './reviewShapes.ts'
import { writtenStories } from './writtenStories.ts'
import { reviewToss } from './reviewToss.ts'
import { reviewSkills } from './reviewSkills.ts'
import { planeLab } from './planeLab.ts'
import { borrowPictures,storySums,coveredSums,remainingSums } from './borrowPictures.ts'
import { borrowLab } from './borrowLab.ts'
import { hundredLab } from './hundredLab.ts'
import { mentalLab } from './mentalLab.ts'
import { writtenLab } from './writtenLab.ts'
import { relationLab } from './relationLab.ts'
import { shopLab } from './shopLab.ts'
import { lowerReview } from './lowerReview.ts'
import { moreLower } from './lowerActivities.ts'
import { lower } from './gradeOneLower.ts'
import { campusPictures } from './campusPictures.ts'
import { courtyard } from './courtyard.ts'
import { matchPictures } from './matchPictures.ts'
import { partsFive } from './partsFive.ts'
import { storiesFive } from './storiesFive.ts'
import { solidPuzzles } from './solidPuzzles.ts'
import { tensPuzzles } from './tensPuzzles.ts'
import { tenReviewGames } from './tenReviewGames.ts'
import { solidBridge } from './solidBridge.ts'
import { groupByTen } from './groupByTen.ts'
import { placePictures } from './placePictures.ts'
import { sequenceTwenty } from './sequenceTwenty.ts'
import { twentySums } from './twentySums.ts'
import { twentyGames } from './twentyGames.ts'
import { carryGames } from './carryGames.ts'
import { carryPuzzles } from './carryPuzzles.ts'
import { stickStories } from './stickStories.ts'
import { carryTable } from './carryTable.ts'
import { robotPieces } from './robotPieces.ts'
import { reviewTwenty } from './reviewTwenty.ts'
import { mathReflection } from './mathReflection.ts'
import { reviewObjects } from './reviewObjects.ts'
import { playgroundGroups } from './playgroundGroups.ts'
import { firstSeats } from './firstSeats.ts'
import { smallWriting,largeWriting } from './numberWriting.ts'
import { countModels } from './countModels.ts'
import { splitAndMatch } from './splitAndMatch.ts'
import { calculateFive } from './calculateFive.ts'
import { mapFive } from './mapFive.ts'
import { triangleFacts } from './triangleFacts.ts'
import { checkFive } from './checkFive.ts'
import { shareSchool } from './shareSchool.ts'
import { courtyardDetails } from './courtyardDetails.ts'
import { reefCount, rockShells } from './reefCount.ts'
import { fishbowls } from './fishbowls.ts'
import { beforeTen, rodsNine } from './beforeTen.ts'
import { splitNine, splitTable } from './splitNine.ts'
import { numberTrain } from './numberTrain.ts'
import { linksNine } from './linksNine.ts'
import { factFamilies } from './factFamilies.ts'
import { turnNine } from './turnNine.ts'
import { chooseNine } from './chooseNine.ts'
import { pictureNine } from './pictureNine.ts'
import { completeTen } from './completeTen.ts'
import { tenModels } from './tenModels.ts'
import { pondSteps } from './pondSteps.ts'
import { relayTen, reviewTen } from './relayTen.ts'
import { triangleTen } from './triangleTen.ts'
import { solidShelf, shapeOrders } from './solidShelf.ts'
import { toyParts } from './toyParts.ts'
import { stackOrders } from './stackOrders.ts'
import { countTeens } from './countTeens.ts'
import { orderTeens } from './orderTeens.ts'
import { teenFacts } from './teenFacts.ts'
import { track, sportsDay } from './sportsDay.ts'
import { carryPairs, carryRows } from './carryRows.ts'
import { reviewDigits } from './reviewDigits.ts'
import { reviewPond, swanQuestions } from './reviewPond.ts'
import { reviewTables } from './reviewTables.ts'
import { reviewBuild } from './reviewBuild.ts'
import { reviewTasks } from './reviewTasks.ts'
import { upper } from './gradeOne.ts'

type Variation = {
  control:[name:string,min:number,max:number,initial:number]
  calculate:(n:number)=>{demo:LessonScene,steps:[string,string,string]}
}
export type Entry = [title:string, first:string, second:string, third:string, build:LessonScene, variation?:Variation]
function unit(bookId:string,edition:string,volume:string,subject:string,term:number,unitName:string,rows:Entry[]){
  return rows.map(([title,first,second,third,build,variation])=>{
    const text=[first,second,third]
    const labels=text.map(p=>p.split(' ')[0])
    const steps=text.map(p=>p.slice(p.indexOf(' ')+1))
    return {bookId,edition,volume,unitName,subject,term,title,labels,steps,build,variation}
  })
}
const first=(name:string,rows:Entry[])=>unit('1221001101241','六三制 · 人教数学','一年级上册','数学',1,name,rows)

const count=(n:number,order=false):LessonScene=>a=>{
  const start=-(n-1)*.46
  for(const i of range(n)){
    const x=start+i*.92
    const item=order?a.actor(x,0,colors[i%5],0,'左起第 '+(i+1)+' 名',.78):a.fruit(x,0)
    a.animate(0,t=>item.visible=t*n>=i)
    a.label(String(i+1),[x,-1.46],1)
  }
  a.move(a.ring(start,0,.67,.54,gold,1,'从左数'),1,[start+(order?2:n-1)*.92,0])
  if(order)a.ring(start+2*.92,0,.42,1,red,2,'第三名')
  else a.path([[start-.41,.88],[start-.41,1.21],[-start+.41,1.21],[-start+.41,.88]],green,2,.061,'总数')
  a.captions()
}
const compare=(m:number,n:number):LessonScene=>a=>{
  for(const i of range(m))a.fruit(i*1.23-2.46,.96)
  for(const i of range(n))a.move(a.drum(i*.72-1.8,-1.47,0,.41,.25,sky,0,'餐盘'),1,[i*1.23-2.46,-.76])
  for(const i of range(Math.min(m,n)))a.path([[i*1.23-2.46,.4],[i*1.23-2.46,-.52]],cream,1,.04)
  a.label(m+(m>n?' > ':m===n?' = ':' < ')+n,[3.69,.2],2,.71)
  a.captions()
}
// 两排十格。每次增减都让学生看见是哪些珠子进、出或换位。
const beads=(start:number,change:number,next:number):LessonScene=>a=>{
  const total=start+change,final=total+next
  for(const i of range(20)){
    const x=i%10*.81-3.65,y=i<10?.68:-.71
    a.ring(x,y,-.22,.36,0x608c86,0,'第 '+(i+1)+' 格',.024)
    for(const [s,low,high] of [[0,0,start],[1,start,total],[2,total,final]]){
      if(i<low||i>=high)continue
      const bead=a.ball(x,y,0,.31,colors[s],s,'第 '+(i+1)+' 颗')
      a.actions.push((phase,t)=>{
        if(phase<s)return
        const out=phase===1&&i>=total||phase===2&&i>=final
        if(phase===2&&s===0&&i>=total){bead.visible=false;return}
        const progress=out?1-t:phase===s?t:1
        bead.position.y=y+(1-progress)*1.33
        bead.scale.setScalar(Math.min(1,progress*3))
      })
    }
  }
  a.captions()
}
const bridge=(m:number,n:number):LessonScene=>a=>{
  const gap=10-m
  for(const i of range(10))a.ring(i*.81-3.65,.83,-.2,.37,cream,0,'十格阵',.03)
  for(const i of range(m))a.ball(i*.81-3.65,.83,0,.32,sky,0,'第一个加数')
  for(const i of range(n)){
    const b=a.ball(i*.81-3.65,-.84,0,.32,gold,0,'第二个加数')
    if(i<gap)a.move(b,1,[(m+i)*.81-3.65,.83,.12],.41)
    else a.move(b,2,[(i-gap)*.81-3.65,-.84])
  }
  a.label('10 + '+(n-gap)+' = '+(m+n),[0,1.83],2,.6)
  a.captions()
}
const jump=(from:number,delta:number):LessonScene=>a=>{
  const min=Math.min(from,from+delta)
  const first=min<0?min-1:Math.max(0,Math.min(12,min-1))
  a.path([[-4,0],[4,0]],cream)
  for(const i of range(9)){
    a.path([[i-4,0],[i-4,.27]],cream)
    a.label(String(first+i),[i-4,-.53],0,.49)
  }
  const start=from-first-4
  const b=a.ball(start,.43,.12,.23,gold,0,'起点 '+from)
  a.animate(1,t=>b.position.set(start+delta*t,.43+.75*Math.abs(Math.sin(pi*delta*t)),.12))
  a.ring(start+delta,-.53,0,.46,green,2,'落点')
  a.captions()
}
const split=(n:number,left:number):LessonScene=>a=>{
  for(const i of range(n)){
    const b=a.ball((i-(n-1)/2)*.75,1.21,0,.32,i<left?sky:gold,0,'第 '+(i+1)+' 颗')
    a.animate(1,t=>{b.position.y=1.21-2.24*t;b.position.x=(i-(n-1)/2)*.75+t*(i<left?-.74:.74)})
    a.animate(2,t=>{b.position.x+=t*(i<left?.74:-.74);b.position.y+=1.49*t})
  }
  a.label(left+' + '+(n-left)+' = '+n,[0,1.57],2,.69)
  a.captions()
}
const blocks:LessonScene=a=>{
  a.box(-2,0,0,1.56,1.56,1.56,sky,0,'正方体')
  const block=a.box(2,0,0,1.56,1.56,1.56,gold,1,'长方体')
  a.animate(1,t=>block.scale.x=1+.88*t)
  for(const x of [-2,2])a.path([[x-1,-1.34],[x+1,-1.34]],cream,2)
  a.captions()
}

export const bookLessons=[
  ...first('数学游戏',[
    ['按顺序点数','起点 从左边的第一个苹果开始。','对应 指一个苹果，报一个数。','总数 最后数到五，说明一共五个。',count(5)],
    ['一一对应比多少','摆放 有四个苹果，只有三个盘子。','配对 一个苹果配一个盘子。','多一个 最后还剩一个苹果，所以苹果多一个。',compare(4,3)],
  ]),
  ...first('第一单元',[
    ['认识一到五','物品 桌上有几只苹果？','顺序 从一开始，接着数二、三、四。','表示 可以用数字四来表示这些苹果的数量。',count(4)],
    ['相等与小于','两行 上面三个苹果，下面五个盘子。','对齐 前三对一一对应，数量相等。','小于 还空着两个盘子，三小于五。',compare(3,5)],
    ['几和第几','排队 一共五个同学。','方向 约好从左往右数。','第几 第三个是一个人，三个是三个人。',count(5,true)],
    ['五的分与合','整体 先摆五颗珠子。','分开 分成两颗和三颗。','合并 合起来还是五颗。',split(5,2)],
    ['加法表示合并','先有 盘里有两颗蓝珠。','添上 再放入一颗黄珠。','合并 再添一颗红珠，现在共有四颗。',beads(2,1,1)],
    ['零和减法','原有 看这三颗蓝珠。','拿走 先拿走两颗，还剩一颗。','没有 再拿走一颗，一颗也没剩，用零表示。',beads(3,-2,-1)],
    ['从零开始的数序','零点 尺子上零刻度表示起点。','向右 每跳一小格，数就增加一。','终点 从零走五格，到达五。',jump(0,5)],
  ]),
  ...first('第二单元',[
    ['从六数到十','六 五颗再添一颗是六颗。','八 加上两颗，现在有八颗。','十 再加两颗，刚好填满十格。',beads(6,2,2)],
    ['八的组成','八 先数出八颗珠子。','拆分 五颗一组，另外三颗一组。','配对 八可以分成五和三，五加三得八。',split(8,5)],
    ['十的组成','十 数一数，正好有十颗。','分开 七颗蓝珠，三颗黄珠。','凑十 看到七，就想到还差三颗凑成十。',split(10,7)],
    ['十以内的连加','开始 先放三颗。','第一步 又来两颗，三加二是五。','第二步 再来四颗，五加四得九。',beads(3,2,4)],
    ['十以内的连减','开始 一共有九颗。','第一步 拿走三颗，还剩六颗。','第二步 再拿走两颗，最后剩四颗。',beads(9,-3,-2)],
    ['加减混合','开始 原来有六颗。','先减 先取走四颗，六减四得二。','后加 再添五颗，二加五得七。',beads(6,-4,5)],
    ['倒着数求差','起点 从九开始。','倒数 减三就是往左跳三格。','结果 落在六，九减三等于六。',jump(9,-3)],
  ]),
  ...first('第三单元',[
    ['正方体与长方体','正方体 六个面是一样大的正方形。','长方体 把一条方向拉长，观察各个面的变化。','对比 转动模型，找一找哪些面一样大。',blocks],
    ['圆柱和球怎样滚动','球 球面是弯曲的，球能向不同方向滚。','圆柱 把圆柱横放，沿直线滚动。','底面 把圆柱立起来，可以放稳。',a=>{
      a.box(0,-1.43,0,8.6,.19,2.36,wood)
      a.move(a.ball(-3,-.72,0,.61,sky,0,'球'),0,[3.46,-.72,.86])
      const c=a.drum(-3,-.7,0,.64,1.9,gold,1,'圆柱')
      a.move(c,1,[.25,-.7])
      a.animate(2,t=>{c.rotation.x=(1-t)*pi/2;c.position.y=-.7+.32*t})
      a.captions()
    }],
    ['立体图形的拼搭','底层 用三个相同的小正方体排成一层。','上层 在左右两端各放一个。','计数 上面两个，下面三个，一共有五个。',a=>{
      for(const i of [-1,0,1])a.box(i*1.31,-.69,0,1.28,1.28,1.28,sky,0,'底层')
      for(const i of [-1,1])a.move(a.box(i*1.31,1.89,0,1.28,1.28,1.28,gold,1,'上层'),1,[i*1.31,.62])
      a.label('3 + 2 = 5',[0,1.91],2)
      a.captions()
    }],
  ]),
  ...first('第四单元',[
    ['一个十和几个一','十 十颗珠子排满一行。','个 再添六个一，记在个位。','二十 再补四颗，两个十就是二十。',beads(10,6,4)],
    ['十加几和相应的减法','起点 先放十颗蓝珠。','加法 十加五得十五。','减法 拿走刚加的五颗，十五减五得十。',beads(10,5,-5)],
    ['十几加几不进位','分解 十二是一个十和两个一。','计算 添四颗，个位二加四得六。','检验 再添一颗，十六加一得十七。',beads(12,4,1)],
    ['十几减几不退位','分解 十八有八个一。','计算 先拿走三颗，十八减三得十五。','检验 再拿走两颗，十五减二得十三。',beads(18,-3,-2)],
    ['相邻数与顺序','起点 从十四出发。','顺数 每次加一，数到十九。','相邻 十九的前一个数是十八，后一个数是二十。',jump(14,5)],
  ]),
  ...first('第五单元',[
    ['九加几','九加六 先看九个蓝珠，多少个空位？','凑十 从六颗黄珠里移一颗，正好凑成十。','再加 还剩五颗，十加五等于十五。',bridge(9,6)],
    ['八加几','八加七 八颗蓝珠还差两颗凑成十。','拆七 把七分成二和五，先移两颗。','合并 十加五等于十五。',bridge(8,7)],
    ['七加几','七加五 十格里还空三格。','拆五 从五颗里拨三颗补满第一行。','合并 十加二等于十二。',bridge(7,5)],
    ['六加几','六加八 六还差四凑成十。','拆八 把八分成四和四。','合并 十加四等于十四。',bridge(6,8)],
    ['小数在前的进位加法','四加九 先摆四颗蓝珠和九颗黄珠。','拆九 取六颗补满十格，剩下三颗。','合并 十加三等于十三。',bridge(4,9)],
  ]),
  ...first('复习与关联',[
    ['加减互相检验','原数 先记住七颗蓝珠。','加法 添五颗得到十二颗。','逆向 拿走这五颗，又回到七颗，说明加减可以互相检验。',beads(7,5,-5)],
  ]),
  ...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',[
    ['集合与元素','范围 研究一到六中的偶数。','筛选 把二、四、六移入集合。','归属 四属于这个集合，三不属于。',a=>{
      a.ring(0,-.47,0,1.34,sky,0,'偶数集合').userData.scale.set(1.94,1,1)
      for(const i of range(6)){
        const o=a.group(i*1.26-3.15,1.49,0,0,'元素 '+(i+1))
        o.add(a.ball(0,0,0,.41,i%2?green:red),a.label(String(i+1),[0,0,.45]))
        if(i%2)a.move(o,1,[(i-3)*.72,-.41],.21)
      }
      a.ring(0,-.41,.61,.63,gold,2,'属于')
      a.ring(-.63,1.49,.61,.59,red,2,'不属于')
      a.captions()
    }],
    ['真子集与相等','大集合 圈里有一、二、三这三个元素。','子集 小圈只有一和二，都属于大集合。','真子集 三在大圈里却不在小圈里，所以小圈表示真子集。',a=>{
      a.ring(0,0,0,2,sky,0,'大集合').userData.scale.set(1.72,1,1)
      for(const i of range(3))a.label(String(i+1),[i*1.92-1.92,0],0,.87)
      a.move(a.ring(-2,0,0,1.49,green,1,'子集'),1,[-.96,0])
      a.ring(1.92,0,0,.71,gold,2,'差异元素')
      a.captions()
    }],
    ['交集的共同元素','集合甲 左圈里有一、二、三。','集合乙 右圈里有三、四、五。','交集 同时属于两个集合的元素只有三。',sets(false)],
    ['充分条件与必要条件','前提 如果一个整数能被四整除。','推论 它就一定能被二整除。','逆向 六可以被二整除却不能被四整除，所以逆向不成立。',multiples(4,2)],
    ['全称命题的反例','命题 试判断从二到六的自然数是否都是偶数。','寻找 逐个检查这些数。','反例 三是奇数，一个反例就能否定全称命题。',quantifier(false)],
  ]),
  ...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',[
    ['集合的列举与描述','数轴 在数轴上找到一和五。','限制 取比一大、比五小的整数。','列举 用列举法写出二、三、四，顺序不影响这个集合。',a=>{
      a.path([[-4,-.68],[4,-.68]],cream)
      for(const i of range(7)){
        const x=i*1.12-3.36
        a.label(String(i),[x,-1.24])
        a.ball(x,-.68,0,.11,cream)
        if(i>=2&&i<=4){
          a.move(a.ball(x,-.68,0,.23,gold,1,'整数 '+i),1,[x,.61])
          a.label(String(i),[x,1.26],2)
        }
      }
      a.ring(0,.87,0,1.01,sky,2,'列举集合').userData.scale.set(2,1,1)
      a.captions()
    }],
    ['空集与子集','集合 先看小于四的正整数。','限制 再要求这些数同时大于五，没有符合条件的元素。','空集 空集是每一个集合的子集。',a=>{
      a.ring(0,0,0,2.14,sky,0,'正整数范围')
      for(const i of range(3))a.move(a.ball(i-1,.24,0,.38,colors[i],0,'正整数 '+(i+1)),1,[(i-1)*1.21,.83])
      a.ring(0,-.72,0,.93,gold,1,'没有符合条件的元素')
      a.label('∅',[0,-.72],2,.91)
      a.captions()
    }],
    ['并集与去重','左圈 一、二、三属于左边的集合。','右圈 三、四、五属于右边的集合。','并集 合并后重复元素三只算一次，共有五个元素。',sets(true)],
    ['存在量词与否定','范围 只讨论从二到六的自然数。','存在 至少有一个数是五的倍数，五就满足要求。','否定 否定这个命题，要说范围内每个数都不是五的倍数。',quantifier(true)],
    ['从包含关系判断充分性','条件 三的倍数构成一个集合。','比较 六的倍数都在这个集合中。','结论 是六的倍数，是成为三的倍数的充分条件，反过来不成立。',multiples(6,3)],
  ]),
  ...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 1',[
    ['问名字与交朋友','Hello 两位同学第一次见面。','What’s·your·name 用问句询问对方叫什么名字。','I’m·Mia 回答时可以说，我叫米娅。',a=>{
      a.move(a.actor(-3.6,0,sky,0,'Leo'),0,[-1.46,0])
      a.actor(1.46,0,red,0,'Mia')
      a.move(a.label('? ',[-1.24,1.67],1,.87),1,[1.44,1.67])
      a.label('Mia',[1.5,-1.66],2,.68)
      a.captions()
    }],
    ['分享和帮助','friend 好朋友一起阅读。','share 把自己的书和朋友分享。','help 朋友掉了铅笔，帮他捡起来。',a=>{
      for(const d of [-1,1])a.actor(d*1.74,0,d<0?red:green,0,'朋友')
      a.move(a.book(-1.74,-.31,.7,gold,0,'share'),1,[.36,-.27,.7]).rotation.x=.65
      a.move(a.drum(-.78,-1.46,.67,.084,1.12,sky,1,'help'),2,[1.24,.13,.73],.82).rotation.z=1.04
      a.captions()
    }],
  ]),
  ...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',[
    ['打招呼和告别','Hello 早上遇见伙伴，可以这样问好。','Hi 伙伴也可以这样回应。','Goodbye 分开时记得道别。',a=>{
      for(const d of [-1,1]){
        const p=a.actor(d*3.14,0,d<0?red:sky,0,'同伴')
        a.animate(0,t=>p.position.x=d*(3.14-2.18*t))
        a.animate(1,t=>p.rotation.z=d*.24*Math.sin(t*4*pi))
        a.animate(2,t=>p.position.x+=d*2.4*t)
      }
      a.captions()
    }],
    ['介绍自己的名字','Hi 先笑着打招呼。','My·name·is 这几个词用来告诉别人自己的名字。','Ben 把名字接在后面，试着完整地介绍自己。',a=>{
      a.actor(0,0,green,0,'Ben',1.68)
      a.move(a.box(-3.28,0,.92,1.51,.79,.14,blue,1,'名牌'),1,[0,-.19])
      a.label('Ben',[0,-.18,1.1],2,.71)
      a.captions()
    }],
  ]),
  ...unit('1221001601261','六三制 · 人教数学','六年级上册','数学',11,'确定位置',[
    ['有序数对中的列与行','列 看教室座位，从左往右找到第三列。','行 从前往后确定第五行。','定位 先列后行，数对三、五确定一个座位。',a=>{
      for(const i of range(30))a.box(i%6*1.3-3.25,Math.floor(i/6)*.88-1.75,0,.63,.52,.61,i%6===2?sky:wood,0,'第'+(i%6+1)+'列，第'+(Math.floor(i/6)+1)+'行')
      a.path([[-3.88,1.74,.48],[3.86,1.74,.48]],gold,1)
      a.move(a.ring(-.65,-1.75,.48,.54,red,2,'（3，5）'),2,[-.65,1.74])
      a.captions()
    }],
    ['用方向和距离确定位置','方向 先找到正北方向。','偏角 从北向东转四十度，得到一条射线。','距离 沿这个方向走三格，就能确定终点。',a=>{
      a.path([[-2,-1.27],[-2,2.1]],cream)
      a.label('北',[-2,2.45])
      a.path([[-2,-1.27],[2,-1.27]],cream)
      a.label('东',[2.36,-1.27])
      const x=Math.sin(40*pi/180),y=Math.cos(40*pi/180)
      a.path([[-2,-1.27],[-2+4*x,-1.27+4*y]],sky,1)
      a.path(range(20).map(j=>[-2+Math.sin(j*40*pi/3420),-1.27+Math.cos(j*40*pi/3420)]),gold,1)
      for(const i of [1,2,3])a.ball(-2+x*i,-1.27+y*i,0,.1,cream,2,'第 '+i+' 格')
      a.move(a.ball(-2,-1.27,.24,.24,red,0,'行进位置'),2,[-2+3*x,-1.27+3*y])
      a.captions()
    }],
  ]),
]

function sets(union:boolean):LessonScene{
  return a=>{
    for(const d of [-1,1])a.ring(d*1.39,0,0,2.02,d<0?sky:green,d<0?0:1,'集合边界')
    for(const i of range(5)){
      const x=(i-2)*1.28
      a.label(String(i+1),[x,0,.61],i<3?0:1,.58)
      const b=a.ball(x,0,0,.43,i<2?sky:i===2?gold:green,i<3?0:1,'元素 '+(i+1))
      if(union||i===2)a.move(b,2,[x,.02,.25],.48)
      if(union||i===2)a.ring(x,0,.41,.57,gold,2,'运算结果')
    }
    a.captions()
  }
}
function multiples(m:number,n:number):LessonScene{
  return a=>{
    for(const i of range(12)){
      const x=i%6*1.35-3.38,y=i<6?1:-1
      const v=i+1
      a.label(String(v),[x,y,.41],0,.56)
      if(v%(m===4?m:n)===0)a.ball(x,y,0,.47,blue,0,'满足前提')
      if(v%(m===4?n:m)===0)a.ring(x,y,0,.61,gold,1,'满足条件')
    }
    a.move(a.ring(-3.38,1,.33,.64,red,2,'反例'),2,m===4?[3.37,1]:[-.68,1])
    a.captions()
  }
}
function quantifier(exists:boolean):LessonScene{
  return a=>{
    for(const i of range(5)){
      const x=(i-2)*1.54
      a.ball(x,0,0,.59,colors[i],0,'数 '+(i+2))
      a.label(String(i+2),[x,0,.7],0,.63)
    }
    const x=exists?1.54:-1.54
    a.move(a.ring(-3.08,0,.32,.76,gold,1,'查找元素'),1,[x,0])
    a.label(exists?'5 = 1 × 5':'3 = 2 × 1 + 1',[x,1.42],2)
    a.captions()
  }
}

const pep=(n:number,entries:Entry[])=>unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit '+n,entries)
const proficient=(n:number,entries:Entry[])=>unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit '+n,entries)
const literacy=(n:number,entries:Entry[])=>unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,'第'+n+'单元',entries)

bookLessons.push(
  ...pep(2,[
    ['用英语介绍家人','mother 看家庭合照，先找到妈妈。','father 再指出爸爸。','family 介绍全家可以说，This is my family.',a=>{
      a.move(a.actor(-3.36,0,red,0,'mother',1.32),0,[-1.54,0])
      a.move(a.actor(3.36,0,sky,1,'father',1.4),1,[1.54,0])
      a.actor(0,-.52,gold,2,'me',.85)
      a.path([[-2.59,-1.87],[-2.59,1.94],[2.59,1.94],[2.59,-1.87],[-2.59,-1.87]],cream,2)
      a.captions()
    }],
  ]),
  ...pep(3,[
    ['描述小动物的特征','rabbit 认一认这只兔子。','ears 长耳朵可以说，long ears。','jump 小兔子会跳，试着说，It can jump.',a=>{
      const rabbit=a.group(-2.64,-.53,0,0,'rabbit')
      rabbit.add(a.ball(0,-.29,0,.7,cream),a.ball(.49,.31,0,.58,cream),a.ball(.76,.41,.49,.084,wood),a.ball(-.75,-.19,0,.27,cream))
      for(const x of [.24,.73]){
        const ear=a.ball(x,1.14,0,.19,cream)
        a.animate(1,t=>ear.scale.y=1+2.79*t)
        rabbit.add(ear)
      }
      a.animate(2,t=>rabbit.position.set(-2.64+5.26*t,-.53+.84*Math.abs(Math.sin(3*pi*t)),0))
      a.captions()
    }],
  ]),
  ...pep(4,[
    ['植物怎样生长','seed 种子落入土里。','water 给种子浇水。','tree 过了很久，它长成一棵树。',a=>{
      a.box(0,-1.48,0,6.1,.42,1.56,wood,0,'soil')
      a.move(a.ball(0,1.27,0,.19,gold,0,'seed'),0,[0,-1.14])
      for(const i of range(7))a.move(a.ball(i*.36-1.08,1.62,0,.096,sky,1,'water'),1,[i*.36-1.08,-1.26])
      const g=a.tree(0,-1.27,2)
      a.animate(2,t=>g.scale.setScalar(t*1.22))
      a.captions()
    }],
  ]),
  ...pep(5,[
    ['用颜色辨认物体','red 红色的苹果是哪一个？','green 绿色的苹果滚过来了。','yellow 最后一个苹果是黄色的。',a=>{
      for(const [i,c] of [red,green,gold].entries()){
        const apple=a.fruit(-3.85,.33,i,c)
        a.size(apple,2.16)
        a.move(apple,i,[i*2.96-2.96,0],.82)
      }
      a.captions()
    }],
  ]),
  ...pep(6,[
    ['询问物品数量','How·many 要知道有几个球，先提问。','balls 有多个球，注意使用复数。','six 两行各三个，一共六个，回答，Six balls.',a=>{
      for(const i of range(6))a.move(a.ball(i-2.5,1.56,0,.51,i<3?sky:green,0,'ball'),1,[i%3*1.73-1.73,i<3?.86:-.86])
      a.label('6',[3.23,0],2,1.18)
      a.captions()
    }],
  ]),
  ...proficient(2,[
    ['辨认学习用品','book 这是一本书。','pencil 这是铅笔。','ruler 用来量长度的是尺子。',a=>{
      a.book(-3,0,0,sky,0,'book').rotation.x=1.08
      a.move(a.drum(-2,.86,.42,.14,2.81,gold,1,'pencil'),1,[0,0]).rotation.z=-.29
      a.box(2.91,0,0,.71,3.39,.19,green,2,'ruler')
      for(const i of range(11))a.box(2.73,i*.29-1.46,.16,i%5===0?.35:.21,.046,.09,wood,2)
      a.captions()
    }],
  ]),
  ...proficient(3,[
    ['说出玩具名称','ball 手里有个球。','car 地上开来一辆玩具车。','kite 再抬头看，天上有只风筝。',a=>{
      a.move(a.ball(-3,1.66,0,.64,red,0,'ball'),0,[-3,-.91])
      a.move(a.cart(-1,-.94,green,1,'car'),1,[1.72,-.94])
      a.move(a.box(.83,-.6,0,1.34,1.34,.13,gold,2,'kite'),2,[2.84,1.33]).rotation.z=pi/4
      a.path([[2.84,1.33],[1,.22],[.1,.48],[-.72,-.4]],cream,2)
      a.captions()
    }],
  ]),
  ...proficient(4,[
    ['向别人介绍朋友','This 先指向要介绍的同学。','is 用这个词把前后连起来。','my·friend 连起来说，This is my friend.',a=>{
      a.actor(-2.38,0,green,0,'我')
      a.actor(2.38,0,gold,0,'朋友')
      a.move(a.ring(-2.38,.16,.42,1.35,sky,0,'介绍对象'),0,[2.38,.16])
      a.path([[-1.69,0],[.89,0],[.61,.34]],cream,1)
      a.label('my friend',[2.38,1.94],2)
      a.captions()
    }],
  ]),
  ...proficient(5,[
    ['选择饮品和水果','water 透明杯里装的是水。','milk 白色杯里装的是牛奶。','apple 还可以选一个苹果。',a=>{
      for(const i of range(2)){
        const x=i*3-3
        a.drum(x,-.97,0,.67,.12,wood,i)
        a.path([[x-.72,1.19],[x-.59,-1],[x+.59,-1],[x+.72,1.19]],cream,i)
        const liquid=a.drum(x,0,0,.59,1.75,i?cream:sky,i,i?'milk':'water')
        a.animate(i,t=>{liquid.scale.y=t;liquid.position.y=-.94+.875*t})
      }
      a.size(a.fruit(2.96,0,2),1.91)
      a.captions()
    }],
  ]),
  ...proficient(6,[
    ['说出早餐食物','egg 鸡蛋是椭圆形的。','bread 这片面包用英语怎么说？','rice 碗里装着米饭。',a=>{
      a.ball(-2.98,0,0,.74,cream,0,'egg').userData.scale.set(1,1.34,1)
      a.move(a.box(-1,1.62,0,1.73,1.31,.62,gold,1,'bread'),1,[0,0])
      a.drum(3,-.41,0,.93,.75,sky,2,'bowl')
      for(const i of range(15))a.ball(2.32+i%5*.34,.14+.11*Math.sin(i%5*.74),Math.floor(i/5)*.32-.32,.21,cream,2,'rice')
      a.captions()
    }],
  ]),
  ...literacy(5,[
    ['秋天里的变化','叶色 树叶的颜色由绿转黄。','飘落 观察叶子从树上飘下来的样子。','秋景 从颜色和动作，读出季节的变化。',a=>{
      a.tree(-2.46,-1.7,0,1.34)
      for(const i of range(8)){
        const leaf=a.ball(i*.32-3.52,1.25-i%2*.43,.77,.16,gold,0,'黄叶')
        leaf.userData.scale.set(1.51,.7,.44)
        a.move(leaf,1,[i*.61-2.34,-1.62],.52)
        a.animate(1,t=>leaf.rotation.z=t*pi*(i+1))
      }
      for(const i of range(4))a.path([[i*.73,.94],[i*.73+.26,.79],[i*.73+.51,1.06]],cream,2,.04,'雁群')
      a.captions()
    }],
    ['从游鱼读方位','参照 先找到池塘中央的荷叶。','左右 看小鱼从荷叶左边游到右边。','上下 再看它从荷叶下边游到上边。',a=>{
      const leaf=a.drum(0,0,0,1.14,.18,green,0,'荷叶')
      leaf.rotation.x=1.11
      const fish=a.group(-3.5,0,.61,0,'小鱼')
      const body=a.ball(0,0,0,.37,gold)
      body.scale.x=1.58
      fish.add(body,a.ball(.29,.09,.32,.071,wood),a.box(-.62,0,0,.29,.6,.22,red))
      a.animate(1,t=>fish.position.x=-3.5+7*t)
      a.animate(2,t=>{if(t>0){fish.position.set(0,-2.01+4*t,.91);fish.rotation.z=pi/2}else fish.rotation.z=0})
      a.captions()
    }],
    ['雪地里的足迹','形状 先看雪地里的印子。','比较 三条细长的脚趾和圆圆的肉垫不同。','推想 仔细比较，可以推想哪一行是小鸟走过的。',a=>{
      a.box(0,0,-.64,8.33,3.51,.22,cream,0,'雪地')
      for(const i of range(6)){
        const x=i*1.29-3.29
        for(const d of [-1,0,1])a.rod([x,.47,0],[x+.32*d,1.17-Math.abs(d)*.12,0],.063,wood,0,'鸟爪')
        a.ball(x,-1,0,.24,wood,1,'肉垫')
        for(const d of [-1,0,1])a.ball(x+.29*d,-.51-.13*Math.abs(d),0,.108,wood,1,'脚趾')
      }
      a.move(a.ring(-3.29,.86,.27,.61,red,2,'鸟的足迹'),2,[3.16,.86])
      a.captions()
    }],
  ]),
  ...literacy(6,[
    ['合体字里的日和月','日 看左边，太阳让人想到日。','月 再看右边，月亮让人想到月。','明 两部分左右相合，组成明亮的明。',a=>{
      a.ball(-2.48,.74,0,.83,gold,0,'太阳')
      a.ball(2.48,.74,0,.83,cream,1,'月亮')
      a.move(a.label('日',[-2.48,-.97],0,1),2,[-.39,-.97])
      a.move(a.label('月',[2.48,-.97],1,1),2,[.39,-.97])
      a.label('明',[0,.73],2,1.21)
      a.captions()
    }],
    ['用量词整理书包','本 课本可以说一本书。','支 铅笔可以说一支笔。','把 尺子可以说一把尺子。',a=>{
      a.move(a.book(-3,1.47,0,sky,0,'一本书'),0,[-3,0]).rotation.x=1.28
      a.move(a.drum(0,1.41,0,.13,2.51,gold,1,'一支笔'),1,[0,0]).rotation.z=.36
      a.move(a.box(3,1.33,0,.55,2.73,.21,green,2,'一把尺子'),2,[3,0]).rotation.z=-.21
      a.captions()
    }],
  ]),
  ...literacy(7,[
    ['影子和光的方向','光源 先看光从哪边照过来。','物体 小树挡住了光。','影子 太阳换到另一边，影子也跟着换了方向。',a=>{
      a.tree(0,-1.27,1)
      a.move(a.ball(-3,1.43,0,.53,gold,0,'太阳'),2,[3,1.43],.38)
      const shadow=a.box(1.59,-1.34,0,3.16,.18,.85,blue,1,'树影')
      a.animate(2,t=>{shadow.position.x=1.58*(1-2*t);shadow.scale.x=Math.abs(1-2*t)})
      a.captions()
    }],
    ['遇到困难怎样合作','相遇 两个伙伴从桥的两头走来。','困难 桥面太窄，一起走会挡住对方。','解决 一个先退让，让另一个过去。',a=>{
      a.box(0,-1.04,0,6,.27,1,wood,0,'独木桥')
      const l=a.actor(-3.33,0,sky,0,'左边的伙伴',.75),r=a.actor(3.33,0,gold,0,'右边的伙伴',.75)
      a.animate(1,t=>{l.position.x=-3.33+2.82*t;r.position.x=3.33-2.82*t})
      a.animate(2,t=>{r.position.x+=3.43*Math.min(1,t*2);l.position.x+=3.68*Math.max(0,2*t-1)})
      a.captions()
    }],
  ]),
  ...literacy(8,[
    ['比较尾巴的长短','起点 先把两条尾巴的起点对齐。','比较 顺着两条尾巴看到末端。','结论 伸得更远的那一条更长。',a=>{
      for(const i of range(2)){
        const y=i?-.92:.92
        a.ball(-2.77,y,0,.64,colors[i],0,'身体')
        a.rod([-2.21,y,0],[i?3:.54,y,0],.186,colors[i],1,'尾巴')
      }
      a.path([[.54,.53],[.54,-.26],[3,-.26],[3,-.59]],cream,2,.043,'长出部分')
      a.captions()
    }],
    ['乌鸦喝水的因果顺序','起因 水面太低，够不着。','办法 一颗一颗往水里放石子。','结果 水面升高，就能喝到水了。',a=>{
      a.path([[-1.3,1.73],[-1.3,-1.64],[1.3,-1.64],[1.3,1.73]],cream,0,.083,'瓶子')
      const water=a.box(0,-1.14,-.34,2.48,.88,.55,sky,0,'水面')
      for(const i of range(12)){
        const stone=a.ball(0,1.97,.33,.26,wood,1,'石子')
        a.animate(1,t=>{const u=Math.min(1,Math.max(0,t*13-i));stone.visible=t*13>=i;stone.position.set((i%4-1.5)*.58*u,1.97-u*(3.28-Math.floor(i/4)*.51),.33)})
      }
      a.animate(1,t=>{water.scale.y=1+2.4*t;water.position.y=-1.14+1.056*t})
      const bird=a.group(-2.5,1.24,.49,0,'乌鸦')
      bird.add(a.ball(0,0,0,.56,0x203042),a.box(.57,0,0,.64,.21,.19,gold),a.ball(.24,.13,.52,.06,cream))
      a.move(bird,2,[-.94,1.72])
      a.captions()
    }],
  ]),
  ...unit('1321001602241','五四制 · 人教数学','六年级下册','数学',12,'第六章',[
    ['相反方向与正负数','原点 从零出发，规定向右为正。','正数 向右三格记作正三。','负数 向左三格记作负三，两个点关于原点对称。',a=>{
      a.path([[-4,0],[4,0],[3.64,.29]],cream)
      for(const i of range(9))a.label(String(i-4),[i-4,-.62],0,.48)
      for(const d of [1,-1])a.move(a.ball(0,0,0,.21,d>0?sky:red,d>0?1:2,'坐标 '+d*3),d>0?1:2,[d*3,0],.83)
      a.captions()
    }],
    ['数轴上比较负数','起点 找到负五和负二。','方向 从负五向右走三格，到负二。','比较 越靠右表示的数越大，所以负五小于负二。',jump(-5,3)],
  ]),
  ...unit('1321001602241','五四制 · 人教数学','六年级下册','数学',12,'第七章',[
    ['跨过零的加法','起点 先在负三处放一颗珠子。','移动 加五，向右跳五格。','到达 经过零以后还有两格，结果是正二。',jump(-3,5)],
  ]),
  ...unit('1321001602241','五四制 · 人教数学','六年级下册','数学',12,'第六章',[
    ['负数的绝对值','零点 绝对值表示到原点的距离。','左侧 负四到零相距四个单位。','右侧 正四到零也相距四个单位，它们的绝对值相等。',a=>{
      a.path([[-4,0],[4,0]],cream)
      for(const i of range(9))a.label(String(i-4),[i-4,-.53],0,.5)
      for(const d of [-1,1]){
        const s=d<0?1:2
        a.move(a.ball(d*4,0,0,.24,colors[s],s,'距离'),s,[0,0],.83)
        a.path([[d*4,.46],[d*4,1.15],[0,1.15],[0,.46]],colors[s],s)
        a.label('4',[d*2,1.69],s)
      }
      a.captions()
    }],
  ]),
)

for(const [name,rows] of upper)bookLessons.push(...first(name,rows))
for(const [name,rows] of lower)bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,name,rows))
for(const [name,rows] of chineseOne)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
bookLessons.push(
  ...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',logicA),
  ...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',logicB),
)

bookLessons.push(
  ...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',inequalitiesA),
  ...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',inequalitiesB),
)
for(const [name,rows] of gradeSix)bookLessons.push(...unit('1221001601261','六三制 · 人教数学','六年级上册','数学',11,name,rows))
for(const [name,rows] of pepThree)bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,name,rows))
for(const [name,rows] of jingThree)bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,name,rows))
for(const [name,rows] of fiveFour)bookLessons.push(...unit('1321001601231','五四制 · 人教数学','六年级上册','数学',11,name,rows))
for(const [name,rows] of fiveFourLower)bookLessons.push(...unit('1321001602241','五四制 · 人教数学','六年级下册','数学',12,name,rows))

bookLessons.push(
  ...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',functionsA),
  ...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',functionsB),
)

bookLessons.push(
  ...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',zerosB),
  ...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',exponents),
)
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',[...angles,...waves,...cycles]))

bookLessons.push(
  ...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',detailsA),
  ...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',detailsB),
  ...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',quadraticA),
  ...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',quadraticB),
)
for(const [name,rows] of writingOne)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,'附表',[...strokeTable,...radicalTable]))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',reciprocalSum))
bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,'第1单元',readingOne))
for(const [name,rows] of pinyinReading)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of autumnReading)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of taleReading)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of gardens)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of gardenFive)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of gardenSix)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of gardenSeven)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of gardenEight)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,'第4单元',sounds))
for(const [name,rows] of gardenPractice)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of readAutumn)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of readCharacters)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of readMoon)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of readTails)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of readFirst)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of readPinyin)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of writePinyin)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of blend2)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of blend3)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of blend4)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))
for(const [name,rows] of abcThree)bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,name,rows))
for(const [name,rows] of compoundTones)bookLessons.push(...unit('1211001101241','六三制 · 统编语文','一年级上册','语文',1,name,rows))

bookLessons.push(
  ...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 1',friends),
  ...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 2',families),
  ...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 3',zooWords),
  ...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 4',gardenWords),
  ...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 5',colourWords),
  ...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 6',numberWords),
)
for(const [name,rows] of storiesA)bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,name,rows))
for(const [name,rows] of storiesB)bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,name,rows))
for(const [name,rows] of listening)bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,name,rows))
for(const [i,rows] of [greetings,school,toys,friendsJT,drinks,food].entries())bookLessons.push(...proficient(i+1,rows))
for(const group of [lettersJT,readA,readB,listeningJT,rhythms]){
  for(const [name,rows] of group)bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,name,rows))
}
for(const group of [signedNumbers,rationalRules,powersPractice,placeValue,algebraSix,polynomialSix,spatialSix,segmentsSix,anglesSix,stadiumSix,
  reviewNumbers,reviewRules,reviewExpressions,reviewTerms,reviewMeasures,reviewSpace]){
  for(const [name,rows] of group)bookLessons.push(...unit('1321001602241','五四制 · 人教数学','六年级下册','数学',12,name,rows))
}
for(const group of [fractionUpper,circleUpper,volumeUpper,percentUpper,ratioUpper,
  fractionWorkshop,perimeterWorkshop,areaWorkshop,volumeWorkshop,percentWorkshop,ratioWorkshop,ratioReview]){
  for(const [name,rows] of group)bookLessons.push(...unit('1321001601231','五四制 · 人教数学','六年级上册','数学',11,name,rows))
}
for(const group of [schoolGames,fivePractice,tenPractice,solidPractice,twentyPractice,makeTen,reviewOne]){
  for(const [name,rows] of group)bookLessons.push(...first(name,rows))
}
const lowerPractice:[string,Entry[]][]=[
  ['第一单元',planeLab],
  ['第二单元',borrowLab],
  ['第三单元',hundredLab],
  ['第四单元',mentalLab],
  ['第五单元',writtenLab],
  ['第六单元',relationLab],
  ['欢乐购物街',shopLab],
  ['复习与关联',lowerReview],
  ...moreLower,
]
for(const [name,rows] of lowerPractice)bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,name,rows))
const sixPractice:[string,Entry[]][]=[
  ['确定位置',positionWorkshop],
  ['分数乘法',productWorkshop],
  ['分数除法',quotientWorkshop],
  ['生活中的负数',negativeWorkshop],
  ['圆',roundWorkshop],
  ['体育中的数学',sportsWorkshop],
  ['百分数',rateWorkshop],
  ['百分数',changeWorkshop],
  ['百分数',cutoffWorkshop],
  ['水是生命之源',waterWorkshop],
  ['复习与关联',linkWorkshop],
  ['复习与关联',nestWorkshop],
]
for(const [name,rows] of sixPractice)bookLessons.push(...unit('1221001601261','六三制 · 人教数学','六年级上册','数学',11,name,rows))
const highBPractice:[string,Entry[]][]=[
  ['第一章',setLabB],
  ['第一章',vennLabB],
  ['第一章',conditionLabB],
  ['第二章',equationLabB],
  ['第二章',systemLabB],
  ['第二章',orderLabB],
  ['第二章',signLabB],
  ['第二章',meanLabB],
  ['第三章',mappingLabB],
  ['第三章',slopeLabB],
  ['第三章',symmetryLabB],
  ['第三章',zeroLabB],
  ['第三章',modelLabB],
  ['第三章',appleLabB],
  ['第一章',reviewSetsB],
  ['第二章',reviewEquationsB],
  ['第三章',reportLabB],
  ['第三章',reviewFunctionsB],
  ['第一章',reviewProofsB],
  ['第二章',reviewBoundsB],
  ['第二章',compoundLabB],
]
for(const [name,rows] of highBPractice)bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,name,rows))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',elementsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',relationA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',combineA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',criterionA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',quantifierA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',orderingA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',meansA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',quadraticPracticeA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',orderProofA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',foldA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',signA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',reviewTwoA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',membersA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',subsetsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',intersectionA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',parallelA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',witnessA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',reviewOneA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',mappingA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',variationA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',mileageA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',readGraphA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',compareRuleA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',stepModelA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',domainPracticeA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',matchPracticeA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',monotoneA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',symmetryA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',reservoirA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',reviewFunctionA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',reviewModelA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',changeRateA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',powerPracticeA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',readingFunctionA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',rootPowerA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',exponentLawA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',powerReviewA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',growthModelA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',radicalsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',radicalReviewA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',expGraphA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',expReviewA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',logarithmA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',logRulesA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',logReviewA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',logHistoryA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',logDomainA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',logGraphA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',growthCompareA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',logApplicationA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',growthReviewA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',zerosA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',bisectA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',equationHistoryA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',modelDataA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',comparePlansA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',modelCheckA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',zeroPracticeA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',modelLimitsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',modelProofA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',chapterFourA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',chapterRelationsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',chapterTeaA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',projectReportA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',directedA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',anglesPracticeA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',radianScaleA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',arcPracticeA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',sectorLabA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',clockGearA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',unitPointA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',trigSignsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',identityPointA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',ratioReviewA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',ratioCasesA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',ratioProofA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',celestialA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',mirrorAnglesA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',quarterA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',angleCycleA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waveDrawA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',periodLabA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waveBoundsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waveExploreA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',tangentLabA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',tangentPracticeA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waveReviewA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waveScopeA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waveSymmetryA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',chordProofA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',sumAngleA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',recoverAngleA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',doubleAngleA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',halfAngleA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',sectorAreaA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',angleReviewA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',identityA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',angleExploreA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waterWheelA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waveMotionA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',cabinsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waveMapA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',vibrationA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',tideA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',waveUseA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',sunDemandA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',angleSummaryA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',finalRatiosA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',finalWavesA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',finalSumsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',finalPowersA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',finalLimitsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',solarYearA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',quantifierCheckA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',plotControlsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',logCheckA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',logInverseA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',shapeLogicA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第一章',closingSetsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第二章',tightBoundsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第三章',composeBandsA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第四章',coolingFitA))
bookLessons.push(...unit('1421001121191','人教 A 版','必修第一册','数学',19,'第五章',minuteLabA))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',reciprocalSetB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',polylineReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',degreeReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',eliminationReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',factorBlocksB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',forbiddenRootsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',reverseRootsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',orderProofB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',reverseOrderB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',roadIntervalsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',quadraticSignsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',meansProofB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',intervalPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',boundPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',paperBoundB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',choiceReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',identityRouteB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',crossProductsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',cubeIdentityB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',citySightB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',vietaDerivationB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',rootSetsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',grainHistoryB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',circleSolveB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',planePracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',doorAndMarketB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第二章',identityPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',frustumFunctionB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',domainOutputB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',representationB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',functionWindowB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',verticalProbeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',compareInputsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',campusTripB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',shiftGraphB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',orderScanB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',slopeStepsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',changeRateB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',monotonePracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',turningPointB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',reflectRuleB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',mirrorOrderB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',parityPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',parityProofB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',functionPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',functionPracticeBB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',lowestLineB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',zeroProfileB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',rootCasesB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',continuousPathB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',halveB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',orderedSearchB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',readSignsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',zeroParameterB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',solveZeroB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',classifyRootsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',rootConditionsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',meterModelB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',fencedGroundB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',sampleRatesB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',marginalB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',appleReportB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',incomeModelB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',modelPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',functionHistoryB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',functionMapB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',separateRootsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',powerProofB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',reciprocalReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',setEntryB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',numberFamiliesB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',describeSetB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',intervalEntryB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',setExercisesAOneB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',membershipReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',inclusionReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',subsetPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',joinReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',complementReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',joinPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',setExercisesAB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',setExercisesBB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',setExercisesCB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',truthReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',quantifierReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',truthPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',truthExtensionB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',negationReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',negationPracticeB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',conditionReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',equivalenceReviewB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',logicExercisesAB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',logicExercisesBB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',chapterMapB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第一章',chapterSetsB))
bookLessons.push(...unit('1421001121201','人教 B 版','必修第一册','数学',19,'第三章',tableSignsB))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 1',pepGreetings))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 3',pepCommands.slice(0,5)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 5',pepCommands.slice(5,9)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 1',pepProjectTalk.slice(0,3)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 2',pepProjectTalk.slice(3,6)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 3',pepProjectTalk.slice(6,9)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 4',pepProjectTalk.slice(9,12)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 5',pepProjectTalk.slice(12,15)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 6',pepProjectTalk.slice(15,18)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 1',pepSoundPairs.slice(0,4)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 2',pepSoundPairs.slice(4,8)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 3',pepSoundPairs.slice(8,12)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 4',pepSoundPairs.slice(12,16)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 5',pepSoundPairs.slice(16,21)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 6',pepSoundPairs.slice(21,25)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 6',pepSoundPairs.slice(25,27)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 1',pepReadAlong.slice(0,2)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 2',pepReadAlong.slice(2,5)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 3',pepReadAlong.slice(5,8)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 3',pepReadAlong.slice(8,11)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 4',pepReadAlong.slice(11,15)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 5',pepReadAlong.slice(15,19)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 6',pepVisit.slice(0,3)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 6',pepVisit.slice(3,6)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Revision',pepVisit.slice(6,9)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Revision',pepVisit.slice(9,12)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Revision',pepVisit.slice(12,16)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Revision',pepVisit.slice(16,19)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 1',pepBlend.slice(0,3)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 2',pepBlend.slice(3,7)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 3',pepBlend.slice(7,12)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 4',pepBlend.slice(12,17)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 5',pepBlend.slice(17,23)))
bookLessons.push(...unit('1212001301245','六三制 · PEP 三年级起点','三年级上册','英语',5,'Unit 6',pepBlend.slice(23,26)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',jingMeet.slice(0,4)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',jingMeet.slice(4,7)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',jingMeet.slice(7,13)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 2',jingMatch.slice(0,3)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 2',jingMatch.slice(3,7)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 3',jingMatch.slice(7,10)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 3',jingMatch.slice(10,14)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Revision 1',jingMatch.slice(14,17)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 4',jingLook.slice(0,5)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 4',jingLook.slice(5,8)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 4',jingLook.slice(8,10)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 4',jingLook.slice(10,13)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Revision 2',jingLook.slice(13,14)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 5',jingDine.slice(0,3)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 5',jingDine.slice(3,6)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 6',jingDine.slice(6,10)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 6',jingDine.slice(10,13)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Revision 2',jingDine.slice(13,16)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 6',jingDine.slice(16,19)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',jingComplete.slice(0,4)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 2',jingComplete.slice(4,8)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 3',jingComplete.slice(8,12)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 4',jingComplete.slice(12,16)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 5',jingComplete.slice(16,21)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 6',jingComplete.slice(21,26)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',jingDialogue.slice(0,3)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',jingDialogue.slice(3,6)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',jingDialogue.slice(6,8)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 2',jingDialogue.slice(8,10)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 2',jingDialogue.slice(10,13)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 2',jingDialogue.slice(13,17)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Revision 1',jingDialogue.slice(17,19)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 3',jingPlay.slice(0,3)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 3',jingPlay.slice(3,6)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 3',jingPlay.slice(6,9)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 3',jingPlay.slice(9,13)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 4',jingPlay.slice(13,16)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Revision 2',jingPlay.slice(16,17)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 5',jingTable.slice(0,4)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 5',jingTable.slice(4,11)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 5',jingTable.slice(11,14)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 6',jingTable.slice(14,18)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 6',jingTable.slice(18,23)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Revision 2',jingTable.slice(23,26)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',jingSort.slice(0,4)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 2',jingSort.slice(4,8)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 3',jingSort.slice(8,11)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Revision 1',jingSort.slice(11,14)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 4',jingSort.slice(14,18)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Revision 2',jingSort.slice(18,22)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 1',jingStory.slice(0,2)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 2',jingStory.slice(2,4)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 4',jingStory.slice(4,8)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 5',jingStory.slice(8,13)))
bookLessons.push(...unit('1212001301244','六三制 · 精通三年级起点','三年级上册','英语',5,'Unit 6',jingStory.slice(13,15)))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第一单元',[...planePictures,...planePuzzles]))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第二单元',[...borrowPictures,...storySums,...coveredSums]))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第二单元',remainingSums))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第三单元',hundredPictures))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第三单元',[...numberRoutes,...comparePictures]))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第四单元',mentalPictures))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第五单元',writtenPictures))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第五单元',writtenChecks))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第六单元',relationChecks))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'欢乐购物街',shopChecks))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'复习与关联',reviewTable))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'复习与关联',reviewCounts))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'复习与关联',reviewSale))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'复习与关联',reviewShapes))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'第五单元',writtenStories))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'复习与关联',reviewToss))
bookLessons.push(...unit('1221001102241','六三制 · 人教数学','一年级下册','数学',2,'复习与关联',reviewSkills))
bookLessons.push(...first('数学游戏',campusPictures))
bookLessons.push(...first('第一单元',courtyard))
bookLessons.push(...first('第一单元',matchPictures))
bookLessons.push(...first('第一单元',partsFive))
bookLessons.push(...first('第一单元',storiesFive))
bookLessons.push(...first('第三单元',solidPuzzles))
bookLessons.push(...first('第二单元',tensPuzzles))
bookLessons.push(...first('第二单元',tenReviewGames))
bookLessons.push(...first('第三单元',solidBridge))
bookLessons.push(...first('第四单元',groupByTen))
bookLessons.push(...first('第四单元',placePictures))
bookLessons.push(...first('第四单元',sequenceTwenty))
bookLessons.push(...first('第四单元',twentySums))
bookLessons.push(...first('第四单元',twentyGames))
bookLessons.push(...first('第五单元',carryGames))
bookLessons.push(...first('第五单元',carryPuzzles))
bookLessons.push(...first('第五单元',stickStories))
bookLessons.push(...first('第五单元',carryTable))
bookLessons.push(...first('复习与关联',robotPieces))
bookLessons.push(...first('复习与关联',reviewTwenty))
bookLessons.push(...first('复习与关联',mathReflection))
bookLessons.push(...first('复习与关联',reviewObjects))
bookLessons.push(...first('数学游戏',playgroundGroups))
bookLessons.push(...first('数学游戏',firstSeats))
bookLessons.push(...first('第一单元',smallWriting))
bookLessons.push(...first('第二单元',largeWriting))
bookLessons.push(...first('第一单元',countModels))
bookLessons.push(...first('第一单元',splitAndMatch))
bookLessons.push(...first('第一单元',calculateFive))
bookLessons.push(...first('第一单元',mapFive))
bookLessons.push(...first('第一单元',triangleFacts))
bookLessons.push(...first('第一单元',checkFive))
bookLessons.push(...first('数学游戏',shareSchool))
bookLessons.push(...first('第一单元',courtyardDetails))
bookLessons.push(...first('第二单元',reefCount))
bookLessons.push(...first('第二单元',fishbowls))
bookLessons.push(...first('第二单元',beforeTen))
bookLessons.push(...first('第二单元',rodsNine))
bookLessons.push(...first('第二单元',splitNine))
bookLessons.push(...first('第二单元',splitTable))
bookLessons.push(...first('第二单元',numberTrain))
bookLessons.push(...first('第二单元',linksNine))
bookLessons.push(...first('第二单元',factFamilies))
bookLessons.push(...first('第二单元',turnNine))
bookLessons.push(...first('第二单元',chooseNine))
bookLessons.push(...first('第二单元',pictureNine))
bookLessons.push(...first('第二单元',completeTen))
bookLessons.push(...first('第二单元',tenModels))
bookLessons.push(...first('第二单元',pondSteps))
bookLessons.push(...first('第二单元',relayTen))
bookLessons.push(...first('第二单元',triangleTen))
bookLessons.push(...first('第二单元',reviewTen))
bookLessons.push(...first('第三单元',solidShelf))
bookLessons.push(...first('第三单元',toyParts))
bookLessons.push(...first('第三单元',shapeOrders))
bookLessons.push(...first('第三单元',stackOrders))
bookLessons.push(...first('第四单元',countTeens))
bookLessons.push(...first('第四单元',orderTeens))
bookLessons.push(...first('第四单元',teenFacts))
bookLessons.push(...first('第五单元',track))
bookLessons.push(...first('第五单元',carryPairs))
bookLessons.push(...first('第五单元',sportsDay))
bookLessons.push(...first('第五单元',carryRows))
bookLessons.push(...first('第二单元',rockShells))
bookLessons.push(...first('复习与关联',reviewDigits))
bookLessons.push(...first('复习与关联',reviewPond))
bookLessons.push(...first('复习与关联',reviewTables))
bookLessons.push(...first('复习与关联',swanQuestions))
bookLessons.push(...first('复习与关联',reviewBuild))
bookLessons.push(...first('复习与关联',reviewTasks))
