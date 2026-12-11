# Fork notes (tobira-project)

This repository is a fork of
[juicycleff/flutter-unity-view-widget](https://github.com/juicycleff/flutter-unity-view-widget).
It exists so that the patches below live in one place instead of being
re-applied by hand to a copy of `FlutterUnityIntegration`.

## Branches

| Branch | Role |
|---|---|
| `experimental/unity_6000` | Mirror of upstream's branch of the same name. No local commits. |
| `tobiratory/unity_6000` | Default branch. `experimental/unity_6000` plus the patches below. |
| `experimental/unity_6000-customized` | Earlier customization from 2025-12. Kept for reference, not used. |

Releases are tags on `tobiratory/unity_6000` named
`tobiratory-<upstream version>-<n>`, for example `tobiratory-6000.1.0-1`.
Consumers pin the same tag on both sides:

- Flutter: `pubspec.yaml` git dependency, `ref: <tag>`
- Unity: Package Manager git URL
  `https://github.com/tobira-project/flutter-unity-view-widget-customize-build.git?path=example/unity/DemoApp/Assets/FlutterUnityIntegration#<tag>`

## Patches on top of upstream

All of them are under `example/unity/DemoApp/Assets/FlutterUnityIntegration/`.
The Dart, Android and iOS plugin code is unchanged.

### 1–3. Keep the package out of WebGL builds

Our WebGL build is hosted by react-unity-webgl, not by Flutter Web. The
globals `window.handleUnityMessage` and `window.handleUnitySceneLoaded`
exist only in the Flutter Web template, so calling them there throws a
`TypeError` that stops the Unity main loop.

1. `Runtime/FlutterUnityIntegration.asmdef`: `"excludePlatforms": ["WebGL"]`.
   With the assembly compiled out there are no `NativeAPI` externs, so the
   jslib functions are never imported.
   `Demo/Scripts/FlutterUnityIntegration.Demo.asmdef` carries the same
   exclusion: it references the runtime assembly, so without it a WebGL
   build fails to compile the demo scripts.
2. `FlutterUnity.jslib.meta`: WebGL disabled in the plugin importer. If
   only patch 1 is lost, the build fails at link time instead of crashing
   at runtime.
3. `FlutterUnity.jslib`: `typeof ... === "function"` guards around both
   calls. Harmless even if patches 1 and 2 are both lost.

A project that depends on this package and also builds for WebGL must not
keep a `UnityMessageManager` component serialized in a scene or prefab
(it would be a missing script on WebGL); add it at runtime on the
platforms that have it.

To support Flutter Web again, revert patches 1 and 2 and keep patch 3.

### 4. Build the exported unityLibrary without a Unity install

`Editor/Build.cs` replaces `getProperty("unity.androidNdkPath")` and
`getProperty("unity.androidSdkPath")` in the exported `build.gradle` with
`android.ndkDirectory` and `android.sdkDirectory`.

The exported `gradle.properties` holds those two properties as absolute
paths into the Unity install of the machine that ran the export. The
exported library is shared with people who build the Flutter app without
Unity installed, so the IL2CPP step has to use the Android Gradle
plugin's own NDK and SDK.

## Not patched here: ProGuard keep rules

`Editor/Build.cs` inserts keep rules for `com.xraph.plugin` into
`proguard-unity.txt` by replacing an `-ignorewarnings` line. Unity 6000.5
no longer generates that line, so the replace adds nothing. Rather than
patching the script, consuming projects ship the rules through Unity's
Custom Proguard File (`Assets/Plugins/Android/proguard-user.txt`):

```
-keep class com.xraph.plugin.** { *; }
-keep class com.unity3d.plugin.* { *; }
```

## Taking in upstream changes

1. Fast-forward `experimental/unity_6000` to upstream.
2. Rebase `tobiratory/unity_6000` onto it. Each patch is one commit.
3. Tag the result and bump the tag in the consuming project's
   `pubspec.yaml` and `Packages/manifest.json` in the same change.
