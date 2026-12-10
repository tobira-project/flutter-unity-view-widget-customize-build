mergeInto(LibraryManager.library, {
  // window.handleUnityMessage / window.handleUnitySceneLoaded are defined
  // only by the Flutter Web template. Calling them unguarded on any other
  // host page throws a TypeError that stops the Unity main loop.
  OnUnityMessageWeb: function (message) {
     if (typeof window.handleUnityMessage === "function") {
        window.handleUnityMessage(UTF8ToString(message));
     }
  },

  OnUnitySceneLoadedWeb: function (name, buildIndex, isLoaded, IsValid) {
     if (typeof window.handleUnitySceneLoaded === "function") {
        window.handleUnitySceneLoaded(UTF8ToString(name), buildIndex, isLoaded, IsValid);
     }
  },
});
