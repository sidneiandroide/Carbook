package br.carbook.app;
import android.app.job.*;
import java.util.concurrent.atomic.AtomicBoolean;
public class BackupJob extends JobService {
    private volatile AtomicBoolean stopped;
    @Override public boolean onStartJob(JobParameters p){
        AtomicBoolean canceled=new AtomicBoolean(false);stopped=canceled;
        new Thread(()->{
            try { BackupStore.backup(this,false); }
            catch(Exception e){ BackupStore.prefs(this).edit().putBoolean("lastError",true).commit(); }
            finally { if(!canceled.get()){jobFinished(p,false);BackupStore.schedule(this);} }
        },"CarBookBackup").start();return true;
    }
    @Override public boolean onStopJob(JobParameters p){if(stopped!=null)stopped.set(true);return true;}
}
