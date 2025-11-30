---
description: >-
  Detect UI defects like clipped text or overlaps using experimental AI in
  Maestro and generate reports.
---

# assertNoDefectsWithAi

{% hint style="warning" %}
This is an **experimental** feature powered by LLM technology. All feedback is welcome.
{% endhint %}

```yaml
- assertNoDefectsWithAI
```

Takes a screenshot, uploads it to an LLM with a pre-made prompt, and asks the model if it sees any common defects in the provided screenshot.

Common defects include text and UI elements being cut off, overlapping, or not being centered within their containers.

### When to use?

We hope for `assertNoDefectsWithAI` to be used as a "smoke test" for parts of your app that you want to ensure that "look right".

### Demo

{% embed url="https://youtu.be/tfawnGqEhF0" %}

### Output

Output is generated in HTML and JSON formats in the folder for the individual test run:

```
~/.maestro
└── tests
    ├── 2024-08-20_213616
    │   ├── ai-(My first flow).json
    │   ├── ai-(My second flow).json
    │   ├── ai-report-(My first flow).html
    │   ├── ai-report-(My second flow).html
```

<figure><img src="../../.gitbook/assets/ai_demo.png" alt=""><figcaption></figcaption></figure>

### Configuration

{% content-ref url="../configuration/ai-configuration.md" %}
[ai-configuration.md](../configuration/ai-configuration.md)
{% endcontent-ref %}

---
description: >-
  Verify element disappearance with assertNotVisible using text, ID, or
  properties.
---

# assertNotVisible

To assert whether an element is **not visible**, use the following command that takes the same parameters as `tapOn`

```yaml
- assertNotVisible:
    # Same exact parameters as tapOn
```

This command will wait for view to disappear if it is currently visible.

You are most likely going to be using the following properties, but please refer to the [Selectors](../selectors.md) page for an exhaustive list of all available selectors:

* `text` - text in a view
* `id` - id of a view
* `enabled` - `true` if view is enabled
* `checked` - `true` if view is checked
* `focused` - `true` if view has keyboard focus
* `selected` - `true` if view is selected

#### Examples

To check whether view with a text `My Button` is visible you can run the following command:

```yaml
- assertNotVisible: "My Button"
```

To check whether view with a text `My Button` that is **also** enabled is not visible you can run the following command:

```yaml
- assertNotVisible:
    text: "My Button"
    enabled: true
```

Such test will fail if _either_

* There is no button with such text
* There is a button but it is disabled

#### Related commands

{% content-ref url="assertvisible.md" %}
[assertvisible.md](assertvisible.md)
{% endcontent-ref %}

{% content-ref url="asserttrue.md" %}
[asserttrue.md](asserttrue.md)
{% endcontent-ref %}

---
description: Assert JavaScript expressions are true in Maestro flows.
---

# assertTrue

Asserts whether given value is either true, non-empty, or _truthy_ ([in JavaScript terms](https://developer.mozilla.org/en-US/docs/Glossary/Truthy)):

```yaml
- assertTrue: ${value}
```

This command is primarily designed to be used in combination with JavaScript values. For example, you can assert that two views have the same text:

```yaml
- copyTextFrom: View A
- evalScript: ${output.viewA = maestro.copiedText}
- copyTextFrom: View B
- assertTrue: ${output.viewA == maestro.copiedText}
```

You can also use it to immediately fail the test:

```yaml
- assertTrue:
    condition: ${false}
    label: This will always fail
```

#### Related commands

{% content-ref url="assertvisible.md" %}
[assertvisible.md](assertvisible.md)
{% endcontent-ref %}

{% content-ref url="assertnotvisible.md" %}
[assertnotvisible.md](assertnotvisible.md)
{% endcontent-ref %}

---
description: >-
  Confirm element visibility with assertVisible, waiting for appearance and
  state checks.
---

# assertVisible

To assert whether an element is **visible**, use the following command that takes the same parameters as `tapOn`

```yaml
- assertVisible:
    # Same exact parameters as in tapOn or any other command that uses selectors
```

This command will wait for view to appear if it is not visible yet.

You are most likely going to be using the following properties, but please refer to the [Selectors](../selectors.md) page for an exhaustive list of all available selectors:

* `text` - text in a view
* `id` - id of a view
* `enabled` - `true` if view is enabled
* `checked` - `true` if view is checked
* `focused` - `true` if view has keyboard focus
* `selected` - `true` if view is selected

#### Examples

To check whether view with a text `My Button` is visible you can run the following command:

```yaml
- assertVisible: "My Button"
```

To check whether view with a text `My Button` is visible **and** enabled you can run the following command:

```yaml
- assertVisible:
    text: "My Button"
    enabled: true
```

Such test will fail if _either_

* There is no button with such text
* There is a button but it is disabled

#### Related commands

{% content-ref url="assertnotvisible.md" %}
[assertnotvisible.md](assertnotvisible.md)
{% endcontent-ref %}

{% content-ref url="asserttrue.md" %}
[asserttrue.md](asserttrue.md)
{% endcontent-ref %}

---
description: Verify complex UI with AI descriptions in Maestro and generate reports.
---

# assertWithAI

{% hint style="warning" %}
This is an **experimental** feature powered by LLM technology. All feedback is welcome.
{% endhint %}

```yaml
- assertWithAI:
    assertion: Login and password text fields are visible.
```

Takes a screenshot, uploads it to an LLM with a pre-made prompt combined with `assertion`, and asks the model if assertion is true.

### When to use?

We hope for `assertWithAI` to be useful when it's hard (or even impossible) to write the assertion using default assertion commands.

Asserting the presence of a two-factor authentication prompt is a good example.

<figure><img src="../.gitbook/assets/uber_2fa.png" alt=""><figcaption></figcaption></figure>

```yaml
- assertWithAI:
    assertion: A two-factor authentication prompt, with space for 6 digits, is visible.
```

### Demo

{% embed url="https://youtu.be/tfawnGqEhF0" %}

### Output

Output is generated in HTML and JSON formats in the folder for the individual test run:

```
~/.maestro
└── tests
    ├── 2024-08-20_213616
    │   ├── ai-(My first flow).json
    │   ├── ai-(My second flow).json
    │   ├── ai-report-(My first flow).html
    │   ├── ai-report-(My second flow).html
```

<figure><img src="../../.gitbook/assets/ai_demo.png" alt=""><figcaption></figcaption></figure>

### Configuration

{% content-ref url="../configuration/ai-configuration.md" %}
[ai-configuration.md](../configuration/ai-configuration.md)
{% endcontent-ref %}

---
description: Navigate back on Android with back command in Maestro UI tests.
---

# back

The following command navigates user to the previous screen (Android-only at the moment)

```
- back
```

---
description: Clear iOS keychain passwords in Maestro for clean test states.
---

# clearKeychain

Clears the **entire** iOS keychain (not applicable on Android):

```
- clearKeychain
```

---
description: Remove all app data with clearState in Maestro for fresh test starts.
---

# clearState

Clears the application state:

```yaml
- clearState            # clears the state of the current app
- clearState: app.id    # clears the state of an arbitrary app
```

#### What is being cleared?

{% tabs %}
{% tab title="Android" %}
The outcome of the command is identical to:

```
adb shell pm clear {package name}
```

That is removing all app-related data from the device (shared preferences, databases, accounts, etc.)
{% endtab %}

{% tab title="iOS" %}
The command is removing the contents of the application's data folder. An equivalent `idb` command would be:

```
idb file rm --application {bundle id}/
```

[It's also possible to use `xcrun simctl` for that.](https://stackoverflow.com/a/56746729/7009800)
{% endtab %}
{% endtabs %}

---
description: >-
  Copy text from elements and store in maestro.copiedText for reuse in tests or
  scripts.
---

# copyTextFrom

You can copy text from an element and save it in-memory, to paste later. To find the element you wish to copy text from you can use Selectors. For a full list of what selectors are available, please refer to the [Selectors](../selectors.md) page.

### Usage Example

Copy text from an element and paste it into a search field:

```yaml
appId: com.example.app
---
- launchApp
- copyTextFrom:
    id: "someId"
- tapOn:
    id: "searchFieldId"
- pasteText
```

The copied text can also be access in JavaScript using the `maestro.copiedText` property:

```
appId: com.example.app
---
- launchApp
- copyTextFrom:
    id: "someId"
- tapOn:
    id: "searchFieldId"
- inputText: ${'Pasted using JavaScript: ' + maestro.copiedText}
```
---
description: >-
  Double tap elements or points in Maestro with configurable delay and
  selectors. Part of Maestro testing tutorial.
---

# doubleTapOn

It will double tap on a selected element or point.&#x20;

```yaml
- doubleTapOn: "Button"
```

Accepts the same element selectors as tapOn

```yaml
- doubleTapOn:
    id: "someId" # or any other selector
    delay: 100 # (optional) Delay between taps. Default, 100ms
```

### Example

```
appId: com.other.app
---
- launchApp
- doubleTapOn:
    id: buttonId
```
---
description: >-
  Remove characters from text fields with eraseText in Maestro by specifying
  count.
---

# eraseText

The  `eraseText` command removes characters from the currently selected text field (if any) and can be used as such:

```yaml
- eraseText # Removes up to 50 characters (default)
```

If you need to remove more characters, you can specify a number explicitly:

```yaml
- eraseText: 100    # Removes up to 100 characters
```

_Note: This is for searches looking for clearText._

***

{% hint style="warning" %}
**Flakiness on iOS**
{% endhint %}

We have seen cases where `eraseText` can be flaky on iOS. The maestro team is aware of that and is working on it. In the meantime, you can use the following commands to workaround the flakiness of the command:

```
- longPressOn: "<input text id>"
- tapOn: 'Select All'
- eraseText
```
---
description: Run inline JavaScript snippets in Maestro YAML for quick tasks.
---

# evalScript

For more information regarding JavaScript, please refer to the Javascript section:

{% content-ref url="../../advanced/javascript/" %}
[javascript](../../advanced/javascript/)
{% endcontent-ref %}

For very simple computations (like the one above), creating a new file might be cumbersome. `evalScript` allows you to specify JavaScript directly in your Maestro flow.

```yaml
appId: com.example
env:
    MY_NAME: John
---
- launchApp
- evalScript: ${output.myFlow = MY_NAME.toUpperCase()}
- inputText: ${output.myFlow}
```
---
description: Wait for elements to appear or disappear with timeout in Maestro.
---

# extendedWaitUntil

Waits until an element becomes visible. Fails if the element is not visible after the timeout expires. This command will complete as soon as element becomes visible and is not going to wait for timeout to expire.

For an exhaustive list of selectors that can be used, please refer to the [Selectors](../selectors.md) page.

Example usage:

```yaml
- extendedWaitUntil:
    visible: "My text that should be visible" # or any other selector
    timeout: 10000      # Timeout in milliseconds
```

Similarly, it can wait until an element disappears:

```yaml
- extendedWaitUntil:
    notVisible: 
        id: "elementId" # or any other selector
    timeout: 10000
```

#### See also

{% content-ref url="../../advanced/wait.md" %}
[wait.md](../../advanced/wait.md)
{% endcontent-ref %}

---
description: >-
  Extract text from images or elements without ID using AI in Maestro and store
  in variables.
---

# extractTextWithAI

{% hint style="warning" %}
This is an **experimental** feature powered by LLM technology. All feedback is welcome.
{% endhint %}

```yaml
- extractTextWithAI: CAPTCHA value
- inputText: ${aiOutput}
```

Takes a screenshot and tries to extract text value from the screen using LLM. Output is then written into `aiOutput` variable.

The name of the variable is also configurable:

```yaml
- extractTextWithAI:
    query: 'CAPTCHA value'
    outputVariable: 'theCaptchaValue'
```

For AI commands to work, AI must be configured first:

{% content-ref url="../configuration/ai-configuration.md" %}
[ai-configuration.md](../configuration/ai-configuration.md)
{% endcontent-ref %}

### When to use?

`extractTextWithAI` could be a good fit when:

* View ID or content is not known beforehand
  * Search results
* Information on the screen is presented as an image
  * Promotional banners with embedded text
  * Captcha

{% hint style="info" %}
`extractTextWithAI` is not intended to be a replacement for conventional element selectors (such as used with `tapOn`). When possible, prefer to use stable IDs or text values.
{% endhint %}

### Examples

#### Amazon Search Results

Amazon reports its search results without any distinct IDs assigned to each item. We also don't know what will show up in the results beforehand. To work around this problem we can use AI to hint us what is the label of the first product item on this page and then tap on it:

```yaml
- extractTextWithAI: Title of the first item on this page
- tapOn: ${aiOutput}
```

<figure><img src="../../.gitbook/assets/image (4) (1).png" alt=""><figcaption></figcaption></figure>

### Configuration

{% content-ref url="../configuration/ai-configuration.md" %}
[ai-configuration.md](../configuration/ai-configuration.md)
{% endcontent-ref %}


---
description: Hide virtual keyboard in Maestro tests; note potential instability on iOS.
---

# hideKeyboard

### hideKeyboard

To hide the software keyboard, use `hideKeyboard` command:

```yaml
- hideKeyboard
```

{% hint style="warning" %}
On iOS, hideKeyboard can be flaky. [Read more here](../../troubleshooting/known-issues.md#ios-hidekeyboard-flaky).
{% endhint %}


---
description: >-
  Enter text into fields in Maestro, including random emails, names, or numbers
  with length.
---

# inputText

Inputs text (regardless of whether any text field is currently focused or not)

```yaml
- inputText: "Hello World"
```

{% hint style="warning" %}
Unfortunately unicode characters are not supported yet in Android platform. Follow the [GitHub issue](https://github.com/mobile-dev-inc/maestro/issues/146) for status updates.
{% endhint %}

### Input random text

There are several convenience methods for entering a random text input:

```yaml
- inputRandomEmail         # Enters a random Email address
- inputRandomPersonName    # Enters a random person name
- inputRandomNumber        # Enters a random integer number
- inputRandomText          # Enters random unstructured text
- inputRandomCityName      # Enters a random city name, worldwide
- inputRandomCountryName   # Enters the name of a random country
- inputRandomColorName     # Enters a random colour. Might be multiple words.
```

Note: Since Maestro v2.0, the implementation behind the random commands was changed to use [DataFaker](https://www.datafaker.net/), which gives a much wider spread of random data than was available in Maestro v1.x.

#### Length

You can pass length as argument for `Number` and `Text`

```yaml
- inputRandomNumber:
    length: 10  #(default: 8)
- inputRandomText:
    length: 10  #(default: 8)
```

#### Re-using random input

To access and re-use your random input, you can use the [copyTextFrom](copytextfrom.md) function, as shown in the example below.

```yaml
- tapOn:
    id: MyTextInput
- inputRandomText
- copyTextFrom:
    id: MyTextInput

- tapOn: 'Submit' # Assumes a form where the input will be displayed on the next screen

- assertVisible: ${maestro.copiedText}
# or with regex
- assertVisible: ${'.*' + maestro.copiedText + '$'}
# or tapOn
- tapOn: ${maestro.copiedText}
```

---
description: >-
  Terminate app on Android with killApp (stopApp on iOS and Web) to test
  restarts.
---

# killApp

The `killApp` command kills the app on Android. On iOS and Web, it's just an alias for `stopApp`.

```yaml
- killApp
```

Killing the app on Android triggers a **System-initiated Process Death**. It is the equivalent of calling:

```console
adb shell am kill {package name}
```

Here is an example how to fully reproduce a System-initiated Process Death:

{% code title="trigger-process-death.yaml" %}
```yaml
appId: com.example
---
- pressKey: Home # Puts the app into the background
- killApp # Kills the app (adb shell am kill)
- launchApp: # Relaunches the app
    stopApp: false # Without adb shell am stop
```
{% endcode %}

It is advised to use this set of commands as a subFlow (e.g. `trigger-process-death.yaml`) and re-use it via `runFlow` in every other test, to re-check the data of the screen under test after the System-initiated Process Death:

```yaml
appId: com.example
---
- launchApp
- tapOn:
    id: "com.example:id/enter_name"
- inputText: "John Doe"
- tapOn:
    id: "com.example:id/next"
- assertVisible:
    id: "com.example:id/show_name"
    text: "Name = John Doe"
    enabled: true
- runFlow: trigger-process-death.yaml
- assertVisible:
    id: "com.example:id/show_name"
    text: "Name = John Doe"
    label: "Asserts that \"Name = John Doe\" meaning the screen kept its data after System-initiated Process Death"
    enabled: true
- stopApp
```
---
description: Launch app in Maestro with appId, clear state/keychain, and launch arguments.
---

# launchApp

To launch the app under test, simply write:

```
- launchApp
```

To launch an arbitrary app with a given id (package name on Android, bundle id on iOS), do:

```yaml
- launchApp: appId
```

If you need to clear the app state before launching the app, specify a `clearState` flag

```yaml
- launchApp:
    appId: "com.example.app"
    clearState: true
    clearKeychain: true   # optional: clear *entire* iOS keychain
    stopApp: false # optional (true by default): stop the app before launching it
    permissions: { all: deny } # optional: by default all permissions are allowed,
                               # even if clearState: true is passed
```

If you want to test with a permission with a specific value, specify a permissions argument

```yaml
- launchApp:
    permissions:
        notifications: unset # notification permission is unset
        android.permission.ACCESS_FINE_LOCATION: deny # Android fine location permission is denied
```

You can read more about configuring permissions [here](../../advanced/configuring-permissions.md).&#x20;

### Examples

To launch the app

```yaml
- launchApp
```

To launch the app in a clean state


```yaml
- launchApp
    clearState: true
```

To stop the app

```yaml
- stopApp
```

To launch or stop a different app

```yaml
- launchApp: com.example
- stopApp: com.other
```

To bring a backgrounded app to the foreground without restarting it

```yaml
- launchApp
    stopApp: false
```

To restart an already running app

```yaml
- launchApp  # No additional parameters needed, since stopApp: true is the default
```

### Launch Arguments

You can send launch arguments while launching the app for both iOS and Android.

#### Sending launch arguments

Arguments allow sending **String**, **Boolean**, **Double,** and **Integer**. All other data types are by default passed as a String.

```yaml
- launchApp:
    appId: "com.example.app"
    arguments: 
       foo: "This is a string"
       isFooEnabled: false
       fooValue: 3.24
       fooInt: 3
```

#### Receiving arguments on Android

```kotlin
intent.extras?.getBoolean("isFooEnabled")?.let {
    // Do something with isFooEnabled
}

intent.extras?.getString("foo")?.let {
    // Do something with foo
}
```

#### Receiving arguments on iOS

```swift
if ProcessInfo.processInfo.arguments.contains("isFooEnabled") {
    // Do something with isFooEnabled
}

// By default all the values received here would be string
let standardDefaultsDict = UserDefaults.standard.dictionaryRepresentation()
let foo = (standardDefaultsDict["foo"] as? String) ?? "defaultValue"
```

#### Receiving arguments in React Native

```typescript
import { LaunchArguments } from 'react-native-launch-arguments'

export const isFooEnabled = () => {
  try {
    const foo = LaunchArguments.value().isFooEnabled
    return !!foo
  } catch (e) {
    return false
  }
}
```

#### Receiving arguments in Flutter

```dart
import 'package:flutter_launch_arguments/flutter_launch_arguments.dart';

Future<void> getArguments() async {
  final fla = FlutterLaunchArguments();

  final foo = await fla.getString('foo');
  final isFooEnabled = await fla.getBool('isFooEnabled');
  final fooValue = await fla.getDouble('fooValue');
  final fooInt = await fla.getInt('fooInt');
}
```
---
description: >-
  Long press elements or points in Maestro to trigger actions using tapOn
  selectors. Follows test automation best practices.
---

# longPressOn

Like tapOn, but for longer presses. See the [tapOn](tapon.md#long-press) docs for examples.
---
description: >-
  Open links or deep links in apps or browser with Maestro, bypassing iOS
  security.
---

# openLink

To open a link on a device (i.e. a deep link):

```yaml
- openLink: https://example.com
```

### Auto verification of your Android Apps&#x20;

If your app shows a disambiguation dialog along with other apps that can open the web link:

&#x20;![](../../.gitbook/assets/app-disambiguation_2x.png)

You can auto-verify the web link to be opened by your app with `autoVerify` attribute:

```yaml
- openLink: 
    link: https://example.com
    autoVerify: true
```

Beyond Android version 12, web links are by default opened in the web browser. It is possible for maestro to also auto-accept agreements of Google chrome if shown with the same `autoVerify` flag.

### Opening web links in the browser for Android

It is possible with maestro to force open web links with the web browser:

```yaml
- openLink: 
    link: https://example.com
    browser: true
```



### Deeplinks and Custom Protocols

Maestro will also handle custom protocol links in the openLink command:

```
- openLink:
    link: awesomeapp://settings
```

#### iOS Security Confirmation Dialogs

On some iOS versions, the first time the app is launched via deeplink, the OS security may ask for user confirmation. Note that accepting this prompt is permanent for a Simulator, and not affected by things like clearing app state.&#x20;

<p align="center"><img src="../../.gitbook/assets/image (1).png" alt=""></p>

You may need to cater for this in your flow. Example:

```
- openLink:
    link: awesomeapp://settings
- runFlow:
    when:
      visible: 'Open in "Awesome App"'
    commands:
      - tapOn: Open
```

---
description: Paste copied text into focused fields in Maestro from copyTextFrom.
---

# pasteText

Paste any text copied with [copyTextFrom](copytextfrom.md) into the currently focused field.

{% hint style="info" %}
Make sure your text field is in focus before using this command.
{% endhint %}

```yaml
- pasteText
```

### Usage Example

Copy text from an element and paste it into a search field:

```yaml
appId: com.example.app
---
- launchApp
- copyTextFrom:
    id: "someId"
- tapOn:
    id: "searchFieldId"
- pasteText
```
# pressKey

`pressKey` command allows you to press a set of special keys:

* `home` - home button
* `lock` - button to lock the device screen
* `enter` - enter button
* `backspace` - backspace button
* `volume up` and `volume down` - control the volume
* `back` - back button (Android only)
* `power` - power button (Android only)
* `tab` - tab button (Android only)&#x20;

```yaml
- pressKey: Enter
```

#### Android TV

Some of the controls are specific to Android TV Remote:

* `Remote Dpad Up`
* `Remote Dpad Down`
* `Remote Dpad Left`
* `Remote Dpad Right`
* `Remote Dpad Center`
* `Remote Media Play Pause`
* `Remote Media Stop`
* `Remote Media Next`
* `Remote Media Previous`
* `Remote Media Rewind`
* `Remote Media Fast Forward`
* `Remote System Navigation Up`
* `Remote System Navigation Down`
* `Remote Button A`
* `Remote Button B`
* `Remote Menu`
* `TV Input`
* `TV Input HDMI 1`
* `TV Input HDMI 2`
* `TV Input HDMI 3`

# repeat

A command to repeat a set commands until a condition is met.

#### Repeat N times

Repeats set of commands N times

```yaml
- repeat:
    times: 3
    commands:
      - tapOn: Button
      - scroll
```

#### Repeat-while

Repeat set of commands until a condition is satisfied.

```yaml
- repeat:
    while:
      notVisible: "ValueX"
    commands:
      - tapOn: Button
```

A condition can also be a JavaScript expression:

```yaml
- evalScript: ${output.counter = 0}
- repeat:
    while:
      true: ${output.counter < 3}
    commands:
      - tapOn: Button
      - evalScript: ${output.counter = output.counter + 1}
```

To learn more about conditions, see the following section:

{% content-ref url="../../advanced/conditions.md" %}
[conditions.md](../../advanced/conditions.md)
{% endcontent-ref %}

{% hint style="info" %}
If you need to, you can specify both a count and a condition, for example repeating a set of commands whilst an element isn't visible, up to a maximum count of 10 times
{% endhint %}

# retry

Some flaky behaviour is expected or beyond an app's control. For those situations, it can be useful having a small controlled loop that will retry one or more commands a limited number of times.

```yaml
- retry:
    maxRetries: 3
    commands:
      - tapOn:
          id: 'button-that-might-not-be-here-yet'
```

## Parameters

`maxRetries` is an integer indicating the number of times to attempt the flow. Minimum 0, maximum 3. Defaults to 1 retry attempt.

`commands` is a list of commands to run. This, or `file`, must be provided.

`file` is a reference to another flow to attempt. This, or `commands`, must be be provided (but not both).

Like other commands, this accepts the default parameters, such as `label`, `optional` and `env`.

---
description: >-
  Use the runFlow command to reuse flows in Maestro. Run steps from another
  file, pass env arguments, or define inline commands for modular tests.
---

# runFlow

If you'd like to avoid duplication of code or otherwise modularize your Flow files, you can use the `runFlow` command to run commands from another file.

### runFlow

Runs a flow from a specified file:

```yaml
- runFlow: anotherFlow.yaml
```

#### Example

Let's say you have a login sequence that you'd like to reuse across multiple flows. You can write the login commands in a separate file and run those steps from another Flow:

{% tabs %}
{% tab title="Login.yaml" %}
```yaml
appId: com.example.app
---
- launchApp
- tapOn: Username
- inputText: Test User
- tapOn: Password
- inputText: Test Password
- tapOn: Login
```
{% endtab %}

{% tab title="Profile.yaml" %}
```yaml
appId: com.example.app
---
- runFlow: Login.yaml # <-- Run commands from "Login.yaml"
- tapOn: Profile
- assertVisible: "Name: Test User"
```
{% endtab %}

{% tab title="Settings.yaml" %}
```yaml
appId: com.example.app
---
- runFlow: Login.yaml # <-- Run commands from "Login.yaml"
- tapOn: Settings
- assertVisible: "Switch to dark mode"
```
{% endtab %}
{% endtabs %}

#### Arguments

`runFlow` command can accepts arguments that will be passed to subflow, the same way as with `-e` or `env` block in the flow itself (see [Parameters & Constants](../../advanced/parameters-and-constants.md)):

```yaml
- runFlow: 
    file: anotherFlow.yaml
    env:
      MY_PARAMETER: "123"
```

#### Inline flows

If you would like to use `runFlow` without extracting the commands into a separate flow file, you can run your commands inline like this:

```yaml
- runFlow:
    env:
      INNER_ENV: Inner Parameter
    commands:
      - inputText: ${INNER_ENV}
```



{% hint style="warning" %}
Remember that when running in the cloud and requiring another file, you must specify a folder on the command line not just the flow file, e.g. `maestro cloud myApp.apk ./myTestsFolder` else Maestro won't have the files required to run your tests, and you'll receive a 'Failed to parse file' error.
{% endhint %}

# runScript

The `runScript` command runs a provided JavaScript file.

```yaml
appId: com.example
env:
    MY_NAME: John
---
- launchApp
- runScript: myScript.js
- inputText: ${output.myFlow}
```

A script would typically perform some action and set an output value that could be accessed later. See [outputs.md](../../advanced/javascript/outputs.md "mention") for more information.

```javascript
var uppercaseName = MY_NAME.toUpperCase()

output.myFlow = uppercaseName   // returns 'JOHN'
```

{% hint style="info" %}
You can directly access `env` parameters from within JavaScript. See [parameters-and-constants.md](../../advanced/parameters-and-constants.md "mention") for more information.
{% endhint %}

For more information regarding JavaScript, please refer to the JavaScript section:

{% content-ref url="../../advanced/javascript/" %}
[javascript](../../advanced/javascript/)
{% endcontent-ref %}

### File Paths

Paths can be relative or absolute. Relative paths are required for cloud running. Relative paths are relative to the calling flow, not to the directory running the command.

In a directory structure like this:

```
├── flows
│   └── test.yaml
└── scripts
    └── uppercase.js
```

The flow `test.yaml` would look like this:

```yaml
appId: com.example
env:
    MY_NAME: John
---
- launchApp
- runScript: ../scripts/uppercase.js
```

### Passing parameters

`runScript` accepts `env` parameters, in the same way as `runFlow` does (see [nested-flows.md](../../advanced/nested-flows.md "mention")).

```javascript
- runScript:
    file: script.js
    env:
       myParameter: 'Parameter'
```

### Running conditionally

You can use conditionals to run a JavaScript file when some condition is true. For more information, please refer to the [conditionals](../../advanced/conditions.md) documentation.

### Console logging&#x20;

Console logging is supported from the JavaScript files provided in `runScript` command. Logs from JavaScript are redirected to the console when using Maestro CLI.&#x20;

<figure><img src="../../.gitbook/assets/image (2) (1) (1).png" alt=""><figcaption></figcaption></figure>



{% hint style="warning" %}
Remember that when running in the cloud and requiring another file, you must specify a folder on the command line not just the flow file, e.g. `maestro cloud myApp.apk ./myTestsFolder` else Maestro won't have the files required to run your tests, and you'll receive a 'Failed to parse file' error.
{% endhint %}

# scroll

To do a simple vertical scroll you can simply run the following command:

```yaml
- scroll
```
# scrollUntilVisible

To scroll towards a direction until an element becomes visible in the view hierarchy, use the following command:

<pre class="language-yaml"><code class="lang-yaml"><strong>- scrollUntilVisible:
</strong>    element:
      id: "viewId" # or any other selector
    direction: DOWN # DOWN|UP|LEFT|RIGHT (optional, default: DOWN)
    timeout: 50000 # (optional, default: 20000) ms
    speed: 40 # 0-100 (optional, default: 40) Scroll speed. Higher values scroll faster.
    visibilityPercentage: 100 # 0-100 (optional, default: 100) Percentage of element visible in viewport
    centerElement: false # true|false (optional, default: false)
</code></pre>

Please refer to the [Selectors](../selectors.md) page for a full list of supported selectors.

### Direction

The scroll will move towards the direction specified `DOWN|UP|LEFT|RIGHT`. For example, if `DOWN` is specified then it will start scrolling towards the bottom of the screen.



### Timeout

The timeout (in miliseconds) defines how long it should scroll and look for the specified element. The test fails if the timeout ends before the specified element is visible. If the element is visible, the test will move on with the next command / step.



### Center Element

If enabled, it will attempt to stop when the element is closer to the screen center.&#x20;

In case it's not possible to bring the element to the center (i.e it's the last element in the list), it will stop scrolling after few attempts.

```yaml
- scrollUntilVisible:
    centerElement: true
    element:
      text: "Item 6"
```



### Visibility Percentage

By default an element will be considered visible if it is fully displayed in the viewport. You can adjust that threshold by modifying `visibilityPercentage`.



### Example

If you want to scroll until the text "My text" is visible you can run the following command:

```yaml
- scrollUntilVisible:
    element: "My text" # or any other selector
    direction: DOWN
```

If we want to scroll towards the bottom until a view with id `com.example.resource.some_view_id` becomes visible, you can use the `id` selector like this:

```yaml
- scrollUntilVisible:
    element:
      id: ".*some_view_id" # or any other selector
    direction: DOWN
```

# setAirplaneMode

`setAirplaneMode` allows controlling the airplane mode of the device:

```yaml
- setAirplaneMode: enabled
- setAirplaneMode: disabled
```

If you want to toggle the airplane mode, see [toggleAirplaneMode](./toggleairplanemode.md).

{% hint style="info" %}
iOS simulators don't have an airplane mode, this is only available on Android.
{% endhint %}

# setLocation

`setLocation` command applies a mock geolocation to the device:

```
- setLocation:
    latitude: 52.3599976
    longitude: 4.8830301
```

{% hint style="warning" %}
Note that this only updates the co-ordinate location of the emulator/simulator. When [running in the cloud](../../cloud/run-maestro-tests-in-the-cloud.md), if your app relies on IP location, this will still resolve to US.
{% endhint %}

{% hint style="info" %}
Note that for Android, this only works on API level 31 or above. Support for lower levels is coming soon!
{% endhint %}

# setOrientation

`setOrientation` programatically adjusts the orientation of the virtual device.

```yaml
- setOrientation: LANDSCAPE_LEFT
```

By default the virtual device will be launched in a portrait orientation. The following values are supported with this command:

- PORTRAIT
- LANDSCAPE_LEFT
- LANDSCAPE_RIGHT
- UPSIDE_DOWN

# startRecording

To start a screen recording, add the `- startRecording: name` command to your Flow like this:

```yaml
appId: yourAppId
---
- launchApp
- startRecording: recording
...
- stopRecording
...
```

Your recording will then be available in the same directory as the test flow.



To give a startRecording a label, or mark as optional, you can use the long form of the command:

```
- startRecording:
    path: 'logging_in'
    label: 'Begin collecting test evidence'
    optional: true
    
```



To stop a recording in progress, use the `stopRecording` command.

{% content-ref url="stoprecording.md" %}
[stoprecording.md](stoprecording.md)
{% endcontent-ref %}

# stopApp

Stops current application if it is running:

```yaml
- stopApp
```

You can also specify app id of the app to be stopped:

```yaml
- stopApp: appId
```

# stopRecording

You can stop a running screen recording using `- stopRecording`.

```yaml
appId: yourAppId
---
- launchApp
- startRecording: name
...
- stopRecording
```

{% content-ref url="startrecording.md" %}
[startrecording.md](startrecording.md)
{% endcontent-ref %}

# swipe

To have control over the swipe gesture, you have the following choices:

### Relative Swipe Using Percentages

You can specify start and end coordinates in percentages to make the swipe gesture consistent across different screen dimensions:

```yaml
- swipe:  
    start: 90%, 50% # From (90% of width, 50% of height)
    end: 10%, 50% # To (10% of width, 50% of height)
```

### Swiping Directions

Swiping in RIGHT, LEFT, UP, or DOWN directions:

1. **LEFT**: From the right to the left of the screen.
2. **RIGHT**: From the left to the right of the screen.
3. **UP**: From the middle of the device to the top of the device.
4. **DOWN**: From the top of the device to the bottom of the device.

Example:

```yaml
- swipe:              # This command swipes in the left direction from the middle of the device. 
    direction: LEFT
```

Relative start and end coordinates for directional swipe are configured as follows:

<table><thead><tr><th width="156" align="center">Direction</th><th width="286.3333333333333" align="center">Start (x%, y%)</th><th align="center">End (x%, y%)</th></tr></thead><tbody><tr><td align="center">LEFT</td><td align="center">(90% of width, 50% of height)</td><td align="center">(10% of width, 50% of height)</td></tr><tr><td align="center">RIGHT</td><td align="center">(10% of width, 50% of height)</td><td align="center">(90% of width, 50% of height)</td></tr><tr><td align="center">DOWN </td><td align="center">(50% of width, 20% of height)</td><td align="center">(50% of width, 90% of height)</td></tr><tr><td align="center">UP</td><td align="center">(50% of width, 50% of height)</td><td align="center">(50% of width, 10% of height)</td></tr></tbody></table>

A common use case for this is to swipe the onboarding pages.

### Swiping elements

You can also specify elements as a starting point for swipe commands. It will swipe from the middle of the element in the direction you specify. Example:

```yaml
- swipe:
   from: 
     id: "feeditem_identifier" # From (x, y) center of element
   direction: UP # To (50% of width, 10% of height)
    
```

Note that you can use any selector here to target an element to swipe from. Please refer to the [Selectors](../selectors.md) page for a full list of available selectors.

### Swiping Coordinates

You can also specify start and end points for the swipe to have more control:

```yaml
- swipe:                 # This command swipes from point (x:100, y:200) to point (x: 300, y:400). Units are in pixels
    start: 100, 200
    end: 300, 400
```

{% hint style="warning" %}
It is not recommended to use absolute coordinates when swiping as this might mean that your test won't work on a device with a different screen configuration.
{% endhint %}

### Swiping speed

To control swiping speed you can use duration in the swipe command. The more the duration slower the swipe. By default, the swipe command uses 400 milliseconds. To configure speed you can use:

```yaml
- swipe:
    direction: LEFT
    duration: 2000      # Values are in ms.
```

### Control wait time

Maestro usually waits for the screen to settle before moving to the next command, however that is not always desirable.

If your app or screen has the following:

* Moving elements like a countdown timer
* Non-blocking animations that are part of the UI

Then, you can use `waitToSettleTimeoutMs` to limit the time Maestro waits for things to settle

```yaml
- swipe:
    direction: UP
    waitToSettleTimeoutMs: 500 # ms
```

**Note:** This will be a best effort timeout. Maestro will not interrupt core operations to honor the timeout.

# takeScreenshot

`takeScreenshot` saves a screenshot as a PNG file in the Maestro workspace.

```yaml
- takeScreenshot:
    path: LoginScreen # screenshot will be stored as LoginScreen.png
```

It can also be written in the short form:

```yaml
- takeScreenshot: MainScreen # screenshot will be stored as MainScreen.png
```

### Path

Screenshots are saved to a `.maestro` folder inside your workspace by default. You can override that location by using the `--test-output-dir` flag when running `maestro test`. For more details, see [Test Output Directory](../../cli/test-output-directory.md).

The path is relative to the Maestro workspace directory, not to the flow file.

---
description: >-
  Use the tapOn command in Maestro to tap by text or ID, repeat taps, adjust
  wait times, and handle retries for reliable UI test interactions.
---

# tapOn

In order to tap on a view with the text "My text" you can use the shorthand selector for text like this:

```yaml
- tapOn: "My text"
```

You can also use other selectors such as id:

```yaml
- tapOn:
    id: "id" # or any other selector
```

For a full list of selectors, please refer to the [Selectors](../selectors.md) page.

### Repeat taps

In some cases it is desirable to repeat taps. To achieve that, the following is possible:

```yaml
- tapOn:
    text: "Button"
    repeat: 3
    delay: 500 # (optional) Delay between taps. Default 100ms

- tapOn:
    id: "someId"
    repeat: 3
```

### retryTapIfNoChange

Sometimes, a tap will occur too early because an API request is happening and the app isn't ready for the tap. To fix such cases, use retryTapIfNoChange. For example:

```yaml
- tapOn:
    id: "someId"
    retryTapIfNoChange: true
```

In this example, the tapOn will try to tap again if the screen hierarchy doesn't change after the first tap.

### Control wait time

Maestro usually waits for the screen to settle before moving to the next command, however that is not always desirable.

If your app or screen has the following:

* Moving elements like a countdown timer
* Non-blocking animations that are part of the UI

Then, you can use `waitToSettleTimeoutMs` to limit the time Maestro waits for things to settle

```yaml
- tapOn:
    text: "Button"
    waitToSettleTimeoutMs: 500 # ms
```

**Note:** This will be a best effort timeout. Maestro will not interrupt core operations to honor the timeout.

### Tapping on a specific point on the screen

{% hint style="info" %}
Whenever possible, prefer tapping on view id or text instead of coordinates as this might make your tests dependent on a specific type of a device
{% endhint %}

You can specify a relative position on the screen using:

```yaml
- tapOn:
    point: 0%,0%        # top-left corner
- tapOn:
    point: 100%,100%    # bottom-right corner
- tapOn:
    point: 50%,50%      # middle of the screen
```

You can also specify absolute coordinates on the screen to tap on:

```yaml
- tapOn:
    point: 100,200    # This command will tap on point x:100 y:200 on the screen (in pixels)
```

### Tapping on a specific point within another element

If you wish to tap on a point on screen inside another element you can do the following:

```
- tapOn:
    text: "A text with a hyperlink"
    point: "90%,50%"
```

This will find an element with text "A text with a hyperlink" and tapOn towards the end of the sentence where "hyperlink" is located.

### Long press

To long press on a view or a point, use the same exact properties but with a `longPressOn` command:

```yaml
- longPressOn: Text
- longPressOn:
    id: view_id
- longPressOn:
    point: 50%,50%
```

### Long press on a specific point within another element

If you wish to long press on a point on screen inside another element you can do the following:

```
- longPressOn:
    text: "A text with a hyperlink"
    point: "90%,50%"
```

This will find an element with text "A text with a hyperlink" and longPressOn towards the end of the sentence where "hyperlink" is located.

## Example

```yaml
appId: com.android.contacts
---
- launchApp
- tapOn:
    id: .*floating_action_button.* #regex
- inputText: "John"
- tapOn: "Last Name"
- inputText: "Snow"
- tapOn: .*Save.*
```

# toggleAirplaneMode

`toggleAirplaneMode` allows controlling the airplane mode of the device:

```yaml
- toggleAirplaneMode
```

If you want to explicitely enable or disable the airplane mode, see [setAirplaneMode](./setairplanemode.md).

{% hint style="info" %}
iOS simulators don't have an airplane mode, this is only available on Android.
{% endhint %}

# travel

The `travel` command can be used to mock the motion of the user, by specifying a set of points (lat/long coordinates) and a speed:

```yaml
- travel:
    points: # set of lat/long coordinates where user motion should be mocked
      - 0.0,0.0
      - 0.1,0.0
      - 0.1,0.1
      - 0.0,0.1
    speed: 7900 # 7.9 km/s aka orbital velocity
```
# waitForAnimationToEnd

Waits until an ongoing animation/video is fully finished and screen becomes static.

```yaml
- waitForAnimationToEnd
```

Can have an optional timeout (in milliseconds) after which, if the animation is still running, the command is marked as successful and flow continues regardless. This is a maximum value - if Maestro detects animation has ended before the timeout completes, the flow will continue as normal.

```yaml
- waitForAnimationToEnd:
    timeout: 5000
```
---
description: >-
  Learn common Maestro command arguments. Use labels to clarify steps or mask
  data, and optional to continue flows even if commands fail.
---

# Common command arguments

Some arguments are common to all commands.

## Labels

Each Maestro command accepts an optional `label` attribute that lets you customize the command's name:

```yaml
- tapOn:
    id: buy-now
    label: Tap on Buy Now button
    
- inputText:
    label: Input the company email
    text: maestro@mobile.dev

- swipe:
    direction: LEFT
    label: Swipe for onboarding
```

```
✅ Tap on Buy Now button
✅ Input the company email
✅ Swipe for onboarding
```

Setting a label can have an additional advantage of being able to remove sensitive content from console output, for example this:

```
✅ Tap on "Password"
✅ Input text "mySecr3tPassw0rd!"
```

becomes:

```
✅ Tap on "Password"
✅ Enter the test user's password
```

{% hint style="warning" %}
The values will still appear in the logs of the run.
{% endhint %}

Labels are also a useful alternative to comments for contributors trying to understand the intent of a particular step.

```yaml
- extendedWaitUntil:
    visible: Recommended Products
    timeout: 5000
    label: Wait for all personalized content to load
```

## Optional

Each Maestro command accepts an optional `optional` attribute that lets control what should happen if the command fails.

```yaml
- launchApp: com.example.example
- assertVisible:
    text: Summer sale is here!
    optional: true
- tapOn: Sign up now!
```

If `optional` is set to `true`, the flow will continue executing even if the command fails. The warning will be displayed:

```
✅ Launch app "com.example.example"
⚠️ Assert that "Summer sale is here!" is visible (warned)
✅ Tap on "Sign up now!"
```

The default value of `optional` for almost all commands is `false`, which means that the flow will stop executing if any command fails. The only exception (at least for now) are AI-powered commands, which have `optional` set to `true` by default.

{% hint style="info" %}
Setting the `optional` attribute doesn't make sense on some commands, e.g. `back` or `startRecording`. Nevertheless, it's still possible to set it, but it won't have any effect.
{% endhint %}
