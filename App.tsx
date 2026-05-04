import React, { useEffect } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { RootNavigator } from './src/navigation/RootNavigator';
import { store } from './src/store';
import { initializeNotifications } from './src/utils/notification';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    // Initialize notification handlers
    initializeNotifications().then((unsub) => {
      unsubscribe = unsub;
    });

    return () => {
      // Cleanup foreground listener
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
