import XCTest

final class NotebookTests: XCTestCase {
  func testProfileDeskAndStudyResume() throws {
    let app = XCUIApplication()
    app.launch()
    let device = app.buttons["Use a device profile"]
    if device.waitForExistence(timeout: 4) { device.tap() }
    let name = app.textFields.firstMatch
    if app.buttons["Open my study desk"].exists {
      name.tap()
      name.typeText("River")
      if app.toolbars.buttons["Done"].exists { app.toolbars.buttons["Done"].tap() }
      let age = app.textFields["Age in years"]
      XCTAssertTrue(age.waitForExistence(timeout: 4))
      age.tap()
      age.typeText("21")
      if app.toolbars.buttons["Done"].exists { app.toolbars.buttons["Done"].tap() }
      app.descendants(matching: .any).matching(NSPredicate(format:"label == 'With examples'")).firstMatch.tap()
      app.buttons["Open my study desk"].tap()
    }
    let home = app.buttons["Termleaf study desk"]
    XCTAssertTrue(home.waitForExistence(timeout: 10))
    home.tap()
    app.buttons["Your profile"].tap()
    app.buttons["Replay guided tour"].tap()
    XCTAssertTrue(app.staticTexts["Open your first book"].waitForExistence(timeout: 5))
    app.buttons["Next"].tap()
    XCTAssertTrue(app.staticTexts["Bring your own pages"].waitForExistence(timeout: 5))
    app.buttons["Back"].firstMatch.tap()
    XCTAssertTrue(app.staticTexts["Open your first book"].waitForExistence(timeout: 5))
    app.buttons["Skip tour"].tap()
    let library = app.tabBars.buttons["studio-tab-library"]
    XCTAssertTrue(library.waitForExistence(timeout: 5))
    library.tap()
    XCTAssertTrue(app.buttons["Import a book"].waitForExistence(timeout: 4))
    app.tabBars.buttons["studio-tab-home"].tap()
    let reader = app.buttons["Choose a book"]
    XCTAssertTrue(reader.waitForExistence(timeout: 5))
    reader.tap()
    let book = app.descendants(matching: .any).matching(NSPredicate(format:"label CONTAINS 'The heat experiment'")).firstMatch
    XCTAssertTrue(book.waitForExistence(timeout: 5))
    book.tap()
    let open = app.buttons["Open book"]
    if !open.isHittable { app.swipeUp() }
    open.tap()
    let next = app.buttons["Next page"]
    XCTAssertTrue(next.waitForExistence(timeout: 8))
    next.tap()
    XCTAssertTrue(app.staticTexts["What the readings can tell us"].waitForExistence(timeout: 5))
    app.terminate()
    app.launch()
    XCTAssertTrue(home.waitForExistence(timeout: 8))
    home.tap()
    app.tabBars.buttons["studio-tab-sessions"].tap()
    let recent = app.buttons.matching(NSPredicate(format:"label BEGINSWITH 'The heat experiment'")).firstMatch
    XCTAssertTrue(recent.waitForExistence(timeout: 5))
    recent.tap()
    XCTAssertTrue(app.staticTexts["What the readings can tell us"].waitForExistence(timeout: 5))
  }
}

extension NotebookTests {
  func testGoogleSystemChooserCanBeCancelled() throws {
    let app = XCUIApplication()
    app.launch()
    let google = app.buttons["Continue with Google"]
    if !google.waitForExistence(timeout: 7) {
      let profile = app.buttons["Your profile"]
      XCTAssertTrue(profile.waitForExistence(timeout: 5))
      profile.tap()
      app.buttons["Sign out"].tap()
    }
    XCTAssertTrue(google.waitForExistence(timeout: 5))
    google.tap()
    let system = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    let alert = system.alerts.firstMatch
    if alert.waitForExistence(timeout: 6), alert.buttons["Cancel"].exists {
      alert.buttons["Cancel"].tap()
    } else {
      let cancel = app.buttons.matching(NSPredicate(format:"label == 'Cancel' OR label == 'Close' OR label == 'Done'")).firstMatch
      XCTAssertTrue(cancel.waitForExistence(timeout: 10), app.debugDescription)
      cancel.tap()
    }
    XCTAssertTrue(google.waitForExistence(timeout: 8))
    XCTAssertTrue(app.buttons["Use a device profile"].isHittable)
  }
}
