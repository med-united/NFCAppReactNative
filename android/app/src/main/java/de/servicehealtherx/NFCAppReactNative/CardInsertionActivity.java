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

        initializeNfcAdapter();
        initializeCardReader();

        cardCommandHandler = new CardCommandHandler("634344", this);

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
        if (cardCommandHandler != null) {
            eventBus.register(cardCommandHandler);
        } else {
            Log.e("CardInsertionActivity", "cardCommandHandler is null, cannot register");
        }
    }

    private void unregisterEventBus() {
        EventBus eventBus = EventBus.getDefault();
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

    @Override
    protected void onStop() {
        super.onStop();
        Log.d("CardInsertionActivity", "onStop called");
        if (nfcAdapter != null) {
            nfcAdapter.disableForegroundDispatch(this);
        }
        Log.d("CardInsertionActivity", "NFC discovery stopped");
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        unregisterEventBus();
        Log.d("CardInsertionActivity", "onDestroy called");
    }

    public void sendReadEgkDataToReactNative(String jsonData) {
        Log.d("CardInsertionActivity", "Sending JSON data: " + jsonData);
        Intent resultIntent = new Intent();
        resultIntent.putExtra("egkData", jsonData);
        setResult(RESULT_OK, resultIntent);
        Log.d("CardInsertionActivity", "Activity finishing with result");
        finish();
    }
}
