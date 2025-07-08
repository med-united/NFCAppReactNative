package de.servicehealtherx.NFCAppReactNative;

import android.app.Activity;
import android.content.Intent;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.LifecycleEventListener;
import com.facebook.react.bridge.ActivityEventListener;
import android.util.Log;

import org.greenrobot.eventbus.EventBus;
import org.greenrobot.eventbus.Subscribe;
import org.greenrobot.eventbus.ThreadMode;
import org.json.JSONObject;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.modules.core.DeviceEventManagerModule;

public class CardlinkModule extends ReactContextBaseJavaModule implements LifecycleEventListener {

    private Promise scanPromise;
    private int listenerCount = 0;

    public CardlinkModule(ReactApplicationContext reactContext) {
        super(reactContext);
        reactContext.addLifecycleEventListener(this);
        Log.d("CardlinkModule", "CardlinkModule initialized");
    }

    @Override
    public String getName() {
        return "CardlinkModule";
    }

    @ReactMethod
    public void startCardInsertionActivity(String canNumber, String cardSessionId, Promise promise) {
        Log.d("CardlinkModule", "startCardInsertionActivity called with CAN number: " + canNumber);
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("ACTIVITY_ERROR", "Current activity is null");
            return;
        }

        Intent intent = new Intent(getReactApplicationContext(), CardInsertionActivity.class);
        intent.putExtra("CAN_NUMBER", canNumber);
        intent.putExtra("EXPLICIT_START", true);
        currentActivity.startActivityForResult(intent, 1);
        scanPromise = promise;
    }

    // Methods to send from NFC communication to Typescript
    private void sendEventToReactNative(String eventName, String eventData) {
        getReactApplicationContext()
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit(eventName, eventData);
    }

    @Subscribe(threadMode = ThreadMode.MAIN)
    public void onEgkDataEvent(EgkDataEvent event) {
        Log.d("CardlinkModule", "EgkDataEvent received: " + event.getEgkData());
        sendEventToReactNative("onEgkDataEvent", event.getEgkData());
    }

    @Subscribe(threadMode = ThreadMode.MAIN)
    public void onApduResponseEvent(ApduResponseEvent event) {
        Log.d("CardlinkModule", "ApduResponseEvent received: " + event.getResponseBase64());
        sendEventToReactNative("onApduResponseEvent", event.getResponseBase64());
    }

    // Methods to send from Typescript to NFC communication

    @ReactMethod
    public void handleSendAPDU(String payload) {
        try {
            Log.d("CardlinkModule", "Received Decoded Payload: " + payload);
            JSONObject jsonObject = new JSONObject(payload);
            String apdu = jsonObject.getString("apdu");
            EventBus.getDefault().post(new ApduCommandEvent(apdu));
        } catch (Exception e) {
            Log.d("CardlinkModule", "Exception: " + e.getMessage());
        }
    }

    @Override
    public void onHostPause() {
        Log.d("CardlinkModule", "onHostPause");
    }

    @Override
    public void onHostResume() {
        Log.d("CardlinkModule", "onHostResume");
    }

    @Override
    public void onHostDestroy() {
        Log.d("CardlinkModule", "onHostDestroy");
    }

    @ReactMethod
    public void finishCardInsertionActivity() {
        Log.d("CardlinkModule", "Posting FinishActivityEvent");
        EventBus.getDefault().post(new FinishActivityEvent());
        getCurrentActivity().setResult(Activity.RESULT_OK);
        Log.d("CardlinkModule", "Card insertion activity finished");
        scanPromise.resolve("Card insertion activity finished successfully");
    }

    @ReactMethod
    public void addListener(String eventName) {
        Log.d("CardlinkModule", "addListener "+listenerCount);
        if (listenerCount == 0) {
            Log.d("CardlinkModule", "Event listener count is zero, setting up listeners");
            // Set up any upstream listeners or background tasks as necessary
            // Register the EventBus and lifecycle event listener
            EventBus.getDefault().register(this);
        }

        listenerCount += 1;
    }

    @ReactMethod
    public void removeListeners(Integer count) {
        listenerCount -= count;
        Log.d("CardlinkModule", "removeListeners "+listenerCount);
        if (listenerCount == 0) {
            Log.d("CardlinkModule", "Event listener count is zero, deleting listeners");
            // Remove upstream listeners, stop unnecessary background tasks
            EventBus.getDefault().unregister(this);
        }
    }
}
