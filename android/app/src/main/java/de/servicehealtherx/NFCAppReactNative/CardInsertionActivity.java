package de.servicehealtherx.NFCAppReactNative;

import android.app.PendingIntent;
import android.content.Intent;
import android.nfc.NfcAdapter;
import android.nfc.Tag;
import android.os.Bundle;
import android.util.Log;
import androidx.appcompat.app.AppCompatActivity;
import org.greenrobot.eventbus.EventBus;
import de.gematik.ti.cardreader.provider.nfc.entities.NfcCardReader;
import android.util.Base64;
import de.gematik.ti.cardreader.provider.api.command.IResponseApdu;

import org.greenrobot.eventbus.EventBus;
import org.greenrobot.eventbus.Subscribe;
import org.greenrobot.eventbus.ThreadMode;
import org.json.JSONObject;

public class CardInsertionActivity extends AppCompatActivity {

    private NfcAdapter nfcAdapter;
    private NfcCardReader nfcCardReader;
    private PendingIntent pendingIntent;
    private boolean isProcessingNfcTag = false;
    private CardCommandHandler cardCommandHandler;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Log.d("CardInsertionActivity", "onCreate called");

        String canNumber = getIntent().getStringExtra("CAN_NUMBER");
        Log.d("CardInsertionActivity", "Received CAN number: " + canNumber);

        initializeNfcAdapter();
        initializeCardReader();

        cardCommandHandler = new CardCommandHandler(canNumber, this);

        if (nfcAdapter != null) {
            Intent intent = new Intent(this, getClass()).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
            pendingIntent = PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_IMMUTABLE);
        } else {
            Log.e("CardInsertionActivity", "NFC Adapter not available");
            finish();
        }
    }

    private void initializeNfcAdapter() {
        nfcAdapter = NfcAdapter.getDefaultAdapter(this);
        Log.d("CardInsertionActivity", "initializeNfcAdapter called");
    }

    private void initializeCardReader() {
        nfcCardReader = new NfcCardReader(nfcAdapter, this);
        Log.d("CardInsertionActivity", "Card reader initialized");
    }

    /*@Override
    protected void onStart() {
        super.onStart();
        initializeEventBus();
        Log.d("CardInsertionActivity", "onStart called");
    }*/

    @Override
    protected void onResume() {
        super.onResume();
        initializeEventBus();
        startNFCDiscovery();
        Log.d("CardInsertionActivity", "onResume called");
    }

    private void startNFCDiscovery() {
        if (nfcAdapter != null && !isProcessingNfcTag) {
            nfcAdapter.enableForegroundDispatch(this, pendingIntent, null, null);
            Log.d("CardInsertionActivity", "NFC discovery started");
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (nfcAdapter != null) {
            nfcAdapter.disableForegroundDispatch(this);
            Log.d("CardInsertionActivity", "NFC discovery paused");
        }
        unregisterEventBus();
    }

    private void initializeEventBus() {
        EventBus eventBus = EventBus.getDefault();
        Log.e("CardInsertionActivity", "register EventBus");
        eventBus.register(this);
        if (cardCommandHandler != null) {
            eventBus.register(cardCommandHandler);
        } else {
            Log.e("CardInsertionActivity", "cardCommandHandler is null, cannot register");
        }
    }

    private void unregisterEventBus() {
        EventBus eventBus = EventBus.getDefault();
        Log.e("CardInsertionActivity", "unregister EventBus");
        eventBus.unregister(this);
        if (cardCommandHandler != null) {
            eventBus.unregister(cardCommandHandler);
        } else {
            Log.e("CardInsertionActivity", "cardCommandHandler is null, cannot unregister");
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        Log.d("CardInsertionActivity", "New NFC Intent received");

        if (isProcessingNfcTag) {
            Log.d("CardInsertionActivity", "Already processing NFC tag, ignoring duplicate");
            return;
        }

        if (NfcAdapter.ACTION_TAG_DISCOVERED.equals(intent.getAction())) {
            Tag tag = intent.getParcelableExtra(NfcAdapter.EXTRA_TAG);
            if (tag != null) {
                isProcessingNfcTag = true;
                Log.d("CardInsertionActivity", "NFC Tag discovered!");

                nfcAdapter.disableForegroundDispatch(this);

                nfcCardReader.onTagDiscovered(tag);


            } else {
                Log.e("CardInsertionActivity", "Received NFC Intent without tag data");
                setResult(RESULT_CANCELED);
                finish();
            }
        } else {
            Log.e("CardInsertionActivity", "Received an invalid NFC action");
            setResult(RESULT_CANCELED);
            finish();
        }
    }

    @Subscribe(threadMode = ThreadMode.MAIN)
    public void onApduCommandEvent(ApduCommandEvent event) {
        Log.d("CardInsertionActivity", "Received APDU Command Event: " + event.getApduBase64());
        processApduCommand(event.getApduBase64());
    }

    public void processApduCommand(String apduBase64) {
        try {
            byte[] apduBytes = Base64.decode(apduBase64, Base64.DEFAULT);
            Log.d("CardInsertionActivity", "Decoded APDU: " + bytesToHex(apduBytes));

            IResponseApdu responseApdu = cardCommandHandler.sendCommand(apduBytes);

            String responseBase64 = Base64.encodeToString(responseApdu.getBytes(), Base64.DEFAULT);
            Log.d("CardInsertionActivity", "APDU Response: " + responseBase64);

            EventBus.getDefault().post(new ApduResponseEvent(responseBase64));
            Log.d("CardInsertionActivity", "Posted ApduResponseEvent");

        } catch (Exception e) {
            Log.e("CardInsertionActivity", "Error processing APDU command", e);
        }
    }

    private String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02X", b));
        }
        return sb.toString();
    }

    @Override
    protected void onStop() {
        super.onStop();
        Log.d("CardInsertionActivity", "onStop called");
        unregisterEventBus();
        if (nfcAdapter != null) {
            nfcAdapter.disableForegroundDispatch(this);
        }
        Log.d("CardInsertionActivity", "NFC discovery stopped");
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        Log.d("CardInsertionActivity", "onDestroy called");
    }

    public void sendReadEgkDataToReactNative(String jsonData) {
        Log.d("CardInsertionActivity", "Sending JSON data: " + jsonData);

        EventBus.getDefault().post(new EgkDataEvent(jsonData));
        Log.d("CardInsertionActivity", "Data emitted to React Native");
    }

    @Subscribe(threadMode = ThreadMode.MAIN)
    public void onFinishActivityEvent(FinishActivityEvent event) {
        Log.d("CardInsertionActivity", "Received finish FinishActivityEvent, finishing activity");
        finish();
    }
}
