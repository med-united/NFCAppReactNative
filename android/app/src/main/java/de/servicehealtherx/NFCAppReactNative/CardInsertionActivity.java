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
import de.gematik.ti.cardreader.provider.nfc.control.NfcCardChecker;

public class CardInsertionActivity extends AppCompatActivity {

    private NfcAdapter nfcAdapter;
    private NfcCardReader nfcCardReader;
    private NfcCardChecker nfcCardChecker;
    private PendingIntent pendingIntent;
    private boolean isProcessingNfcTag = false;
    private CardCommandHandler cardCommandHandler;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Log.d("CardInsertionActivity", "onCreate called");

        setContentView(R.layout.activity_card_insertion);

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
        nfcCardChecker = new NfcCardChecker(nfcCardReader);
        Log.d("CardInsertionActivity", "Card reader initialized");
    }

    @Override
    protected void onResume() {
        super.onResume();
        initializeEventBus(); // Call after cardCommandHandler initialization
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

        if (isProcessingNfcTag) {
            Log.d("CardInsertionActivity", "Already processing NFC tag, ignoring duplicate");
            return;
        }

        isProcessingNfcTag = true;
        Log.d("CardInsertionActivity", "New NFC Intent received");

        if (NfcAdapter.ACTION_TAG_DISCOVERED.equals(intent.getAction())) {
            Log.d("CardInsertionActivity", "NFC Tag discovered!");

            Tag tag = intent.getParcelableExtra(NfcAdapter.EXTRA_TAG);
            if (tag != null) {
                nfcCardReader.onTagDiscovered(tag);
            } else {
                Log.e("CardInsertionActivity", "Received NFC Intent without tag data");
            }
        } else {
            Log.e("CardInsertionActivity", "Received an invalid NFC action");
            setResult(RESULT_CANCELED);
            finish();
        }

        isProcessingNfcTag = false;
    }

    @Override
    protected void onStop() {
        super.onStop();
        Log.d("CardInsertionActivity", "onStop called");
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        Log.d("CardInsertionActivity", "onDestroy called");
    }
}
