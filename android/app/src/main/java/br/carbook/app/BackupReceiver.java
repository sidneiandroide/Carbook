package br.carbook.app;
import android.content.*;
public class BackupReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c,Intent i){BackupStore.schedule(c);}
}
