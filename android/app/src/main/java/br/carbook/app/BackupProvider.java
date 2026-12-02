package br.carbook.app;
import android.content.*;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
public class BackupProvider extends ContentProvider {
    private File file(Uri uri)throws FileNotFoundException{
        if("/CarBook_update.apk".equals(uri.getPath()))return new File(getContext().getCacheDir(),"shared/CarBook_update.apk");
        if(!"/CarBook_backup.carbook".equals(uri.getPath()))throw new FileNotFoundException();
        return new File(getContext().getCacheDir(),"shared/CarBook_backup.carbook");
    }
    @Override public boolean onCreate(){return true;}
    @Override public String getType(Uri u){return "/CarBook_update.apk".equals(u.getPath())?"application/vnd.android.package-archive":"application/octet-stream";}
    @Override public ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{if(!"r".equals(mode))throw new FileNotFoundException();return ParcelFileDescriptor.open(file(u),ParcelFileDescriptor.MODE_READ_ONLY);}
    @Override public Cursor query(Uri u,String[] projection,String selection,String[] args,String order){try{
        File f=file(u);String[] columns=projection==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:projection;
        MatrixCursor c=new MatrixCursor(columns);Object[] row=new Object[columns.length];for(int n=0;n<columns.length;n++)row[n]=OpenableColumns.DISPLAY_NAME.equals(columns[n])?f.getName():OpenableColumns.SIZE.equals(columns[n])?f.length():null;c.addRow(row);return c;
    }catch(Exception e){return null;}}
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
}
