import { NativeModules, Platform } from 'react-native';

export interface SpamCallerNativeModule {
  reloadCallDirectory(): Promise<void>;
  getExtensionEnabled(): Promise<boolean>;
}

const LINKING_ERROR =
  `The package 'SpamCaller' doesn't seem to be linked. Make sure: \n` +
  Platform.select({ ios: "- Run 'pod install' in the ios folder\n", default: '' }) +
  '- Rebuild the app';

export const SpamCallerModule: SpamCallerNativeModule =
  NativeModules.SpamCallerModule ?? new Proxy({} as SpamCallerNativeModule, {
    get() {
      throw new Error(LINKING_ERROR);
    },
  });
