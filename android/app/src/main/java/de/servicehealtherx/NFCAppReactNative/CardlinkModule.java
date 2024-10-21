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

public class CardlinkModule extends ReactContextBaseJavaModule implements LifecycleEventListener {

    private Promise scanPromise;

    public CardlinkModule(ReactApplicationContext reactContext) {
        super(reactContext);
        EventBus.getDefault().register(this);
        reactContext.addLifecycleEventListener(this);
    }

    @Override
    public String getName() {
        return "CardlinkModule";
    }

    @ReactMethod
    public void startCardInsertionActivity(Promise promise) {
        Log.d("CardlinkModule", "startCardInsertionActivity called");
        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("ACTIVITY_ERROR", "Current activity is null");
            return;
        }

        this.scanPromise = promise;

        Intent intent = new Intent(getReactApplicationContext(), CardInsertionActivity.class);
        intent.putExtra("EXPLICIT_START", true);
        currentActivity.startActivityForResult(intent, 1);
    }

    @Subscribe(threadMode = ThreadMode.MAIN)
    public void onEgkDataEvent(EgkDataEvent event) {
        if (scanPromise != null) {
            Log.d("CardlinkModule", "EgkDataEvent received: " + event.getEgkData());
            scanPromise.resolve(event.getEgkData());
            scanPromise = null;
        }
    }

    @ReactMethod
    public void handleFirstSendAPDU(String payload) {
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
    }

    @Override
    public void onHostResume() {
    }

    @Override
    public void onHostDestroy() {
        EventBus.getDefault().unregister(this);
    }
}
