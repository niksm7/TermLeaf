import XCTest

final class NotebookTests: XCTestCase {
  func testSourceDraftPracticeAndRestart() throws {
    let app = XCUIApplication()
    app.launch()
    let sample = app.buttons["Try a sample lesson"]
    let resume = app.buttons["Continue where I stopped"]
    if sample.waitForExistence(timeout: 8) {
      sample.tap()
    } else {
      let cooling = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Cooling curves")).firstMatch
      XCTAssertTrue(cooling.waitForExistence(timeout: 5))
      cooling.tap()
      app.buttons["Read"].tap()
    }
    let citation = app.buttons.matching(
      NSPredicate(format: "label CONTAINS %@", "Figure 2 · temperature readings")
    ).firstMatch
    XCTAssertTrue(citation.waitForExistence(timeout: 5))
    citation.tap()
    XCTAssertTrue(app.buttons["Close"].waitForExistence(timeout: 3))
    app.buttons["Close"].tap()
    let draft = app.textViews.firstMatch
    XCTAssertTrue(draft.waitForExistence(timeout: 5))
    draft.tap()
    draft.typeText("The covered cup was warmer at 20 minutes.")
    app.terminate()
    app.launch()
    XCTAssertTrue(resume.waitForExistence(timeout: 8))
    resume.tap()
    XCTAssertTrue(draft.waitForExistence(timeout: 5))
    XCTAssertTrue((draft.value as? String)?.contains("20 minutes") == true)
    app.buttons["Practice this"].tap()
    let create = app.buttons["Start practice"]
    if !create.waitForExistence(timeout: 2) {
      let setup = app.buttons["Choose another set"]
      if setup.exists { setup.tap() } else { app.buttons["New set"].tap() }
    }
    XCTAssertTrue(create.waitForExistence(timeout: 5))
    create.tap()
    let answer = app.textFields.firstMatch
    XCTAssertTrue(answer.waitForExistence(timeout: 5))
    answer.tap()
    answer.typeText("8")
    if app.toolbars.buttons["Done"].waitForExistence(timeout: 2) {
      app.toolbars.buttons["Done"].tap()
    }
    app.buttons["Save and continue"].tap()
    app.buttons["Skip"].tap()
    app.buttons["Finish practice"].tap()
    XCTAssertTrue(
      app.descendants(matching: .any).matching(
        NSPredicate(format: "label == %@", "Practice review")
      ).firstMatch.waitForExistence(timeout: 6))
    let screenshot = XCTAttachment(screenshot: app.screenshot())
    screenshot.name = "Simulator saved practice"
    screenshot.lifetime = .keepAlways
    add(screenshot)
  }

  func testStudioDebateResumes() throws {
    let app = XCUIApplication()
    app.launch()
    app.buttons["Explore activities"].firstMatch.tap()
    let debate = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Debate")).firstMatch
    XCTAssertTrue(debate.waitForExistence(timeout: 5))
    debate.tap()
    let draft = app.textViews.firstMatch
    XCTAssertTrue(draft.waitForExistence(timeout: 5))
    draft.tap()
    draft.typeText("Start later when buses allow it.")
    if app.toolbars.buttons["Done"].exists { app.toolbars.buttons["Done"].tap() }
    app.buttons["Save and continue"].tap()
    let challenge = app.buttons["Draw an objection"]
    XCTAssertTrue(challenge.waitForExistence(timeout: 5))
    challenge.tap()
    XCTAssertTrue(app.staticTexts["Saved on this device"].firstMatch.waitForExistence(timeout: 5))
    app.terminate()
    app.launch()
    app.buttons["Continue where I stopped"].tap()
    XCTAssertTrue(challenge.waitForExistence(timeout: 5))
    XCTAssertFalse((app.textViews.firstMatch.value as? String ?? "").isEmpty)
    app.buttons["Save and continue"].tap()
    let reply = app.textViews.firstMatch
    XCTAssertTrue(reply.waitForExistence(timeout: 5))
    reply.tap()
    reply.typeText("We should check the route timetable before changing the start.")
    if app.toolbars.buttons["Done"].exists { app.toolbars.buttons["Done"].tap() }
    app.buttons["Finish activity"].tap()
    XCTAssertTrue(app.buttons["Open in notebook"].waitForExistence(timeout: 5))
  }
}
