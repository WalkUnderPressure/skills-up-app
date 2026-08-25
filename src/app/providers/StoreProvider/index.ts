import { StoreProviderProps } from './ui/StoreProvider';
import StoreProvider from './ui/StoreProvider';
import createReduxStore from './config/store';
import { StoreStateSchema } from './schemas';

export { createReduxStore, StoreProvider };

export type { StoreStateSchema, StoreProviderProps };
