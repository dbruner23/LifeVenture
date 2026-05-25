import { createStore, applyMiddleware, compose } from "redux";
import { thunk } from "redux-thunk";
import { reducers } from "../reducers";

function saveToLocalStorage(store) {
    try {
        window.localStorage.setItem("store", JSON.stringify(store));
    } catch (error) {
        console.log(error);
    }
}

function loadFromLocalStorage() {
    try {
        const serialized = window.localStorage.getItem("store");
        if (!serialized) return undefined;
        return JSON.parse(serialized);
    } catch (error) {
        console.log(error);
        return undefined;
    }
}

const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;
const persistedState = loadFromLocalStorage();

const store = createStore(
    reducers,
    persistedState,
    composeEnhancers(applyMiddleware(thunk))
);

store.subscribe(() => saveToLocalStorage(store.getState()));

export default store;
