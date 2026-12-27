from django.contrib import admin

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait

admin.site.site_header = "Admin Website SMP Muhammadiyah 9 Ngemplak"
admin.site.site_title = "Admin SMP Muh 9 Ngemplak"
admin.site.index_title = "Pengelolaan Konten Sekolah"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "jenis", "npsn", "akreditasi", "telepon", "email")

    def has_add_permission(self, request):
        return not Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("urutan", "nama", "jabatan", "periode")
    search_fields = ("nama", "jabatan")
    ordering = ("urutan", "id")


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("urutan", "nama", "kategori", "slug")
    search_fields = ("nama", "ringkasan", "kategori")
    list_filter = ("kategori",)
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "kategori", "status", "tanggal_terbit", "penulis")
    search_fields = ("judul", "ringkasan", "isi")
    list_filter = ("status", "kategori", "tanggal_terbit")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat", "penyelenggara")
    search_fields = ("nama_kegiatan", "tempat", "keterangan")
    list_filter = ("waktu_mulai",)


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ("subjek", "nama", "email", "waktu_kirim", "sudah_dibaca")
    search_fields = ("nama", "email", "subjek", "pesan")
    list_filter = ("sudah_dibaca", "waktu_kirim")
    readonly_fields = ("nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("urutan", "nama", "url")
    search_fields = ("nama", "url")