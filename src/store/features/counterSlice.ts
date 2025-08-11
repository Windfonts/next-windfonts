import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import { TypefaceOutput } from '@/types/typing';

// Define a type for the slice state
interface CounterState {
  selects: TypefaceOutput[];
}

// Define the initial state using that type
const initialState: CounterState = {
  selects: [],
};

export const counterSlice = createSlice({
  name: 'counter',
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: (create) => ({
    add: create.reducer((state, payload: PayloadAction<TypefaceOutput>) => {
      if (!state.selects.find((item) => item.id === payload.payload.id)) {
        state.selects.push(payload.payload);
      }
    }),
    remove: create.reducer((state, payload: PayloadAction<string>) => {
      state.selects = state.selects.filter((item) => item.id !== payload.payload);
    }),
    clear: create.reducer((state) => {
      state.selects = [];
    }),
  }),
});

export const { add, remove, clear } = counterSlice.actions;

export const counterReducer = counterSlice.reducer;
