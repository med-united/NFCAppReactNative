package de.servicehealtherx.NFCAppReactNative;

public class EgkDataEvent {
    private final String egkData;

    public EgkDataEvent(String egkData) {
        this.egkData = egkData;
    }

    public String getEgkData() {
        return egkData;
    }
}
