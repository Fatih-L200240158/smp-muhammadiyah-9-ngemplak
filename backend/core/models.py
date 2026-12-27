from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def generate_unique_slug(model_cls, value, instance_pk=None, max_length=120):
    base = slugify(value)[:max_length] or "item"
    slug = base
    counter = 2
    qs = model_cls.objects.all()
    if instance_pk:
        qs = qs.exclude(pk=instance_pk)
    while qs.filter(slug=slug).exists():
        suffix = f"-{counter}"
        slug = f"{base[: max_length - len(suffix)]}{suffix}"
        counter += 1
    return slug


class Profil(models.Model):
    class JenisOrganisasi(models.TextChoices):
        PRM = "PRM", "PRM"
        AUM_PENDIDIKAN = "AUM pendidikan", "AUM pendidikan"
        AUM_KESEHATAN = "AUM kesehatan", "AUM kesehatan"
        AUM_SOSIAL = "AUM sosial", "AUM sosial"
        AUM_EKONOMI = "AUM ekonomi", "AUM ekonomi"
        AUM_LAINNYA = "AUM lainnya", "AUM lainnya"

    nama = models.CharField(max_length=150)
    nama_singkat = models.CharField(max_length=60)
    julukan = models.CharField(max_length=60, blank=True)
    jenis = models.CharField(
        max_length=30,
        choices=JenisOrganisasi.choices,
        default=JenisOrganisasi.AUM_PENDIDIKAN,
    )
    organisasi_induk = models.CharField(max_length=150)
    npsn = models.CharField(max_length=20, blank=True)
    akreditasi = models.CharField(max_length=10, blank=True)
    tagline = models.CharField(max_length=200)
    tentang = models.TextField()
    sejarah = models.TextField()
    visi = models.TextField()
    misi = models.TextField(help_text="Tulis satu poin misi per baris.")
    alamat = models.TextField()
    telepon = models.CharField(max_length=40)
    telepon_seluler = models.CharField(max_length=40, blank=True)
    email = models.EmailField()
    website_resmi = models.URLField(blank=True)
    jam_layanan = models.CharField(max_length=120, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True, null=True)

    # Tiga angka penting
    angka1_label = models.CharField(max_length=80)
    angka1_nilai = models.CharField(max_length=40)
    angka1_keterangan = models.CharField(max_length=200, blank=True)

    angka2_label = models.CharField(max_length=80)
    angka2_nilai = models.CharField(max_length=40)
    angka2_keterangan = models.CharField(max_length=200, blank=True)

    angka3_label = models.CharField(max_length=80)
    angka3_nilai = models.CharField(max_length=40)
    angka3_keterangan = models.CharField(max_length=200, blank=True)

    class Meta:
        verbose_name = "Profil Organisasi"
        verbose_name_plural = "Profil Organisasi"

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Hanya boleh ada satu baris Profil.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=120)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=60)
    foto = models.ImageField(upload_to="pengurus/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=1)
    catatan_sumber = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name_plural = "Pengurus"

    def __str__(self):
        return f"{self.nama} — {self.jabatan}"


class Layanan(models.Model):
    nama = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, unique=True, blank=True)
    kategori = models.CharField(max_length=80, default="Program Sekolah")
    ringkasan = models.TextField()
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Layanan / Program"
        verbose_name_plural = "Layanan / Program"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Layanan, self.nama, self.pk, max_length=150)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        today = timezone.localdate()
        return self.filter(status="terbit", tanggal_terbit__lte=today)


class Berita(models.Model):
    class Status(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField(max_length=200)
    slug = models.SlugField(max_length=210, unique=True, blank=True)
    kategori = models.CharField(max_length=80, default="Kegiatan Sekolah")
    ringkasan = models.TextField()
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True, null=True)
    tanggal_terbit = models.DateField(default=timezone.localdate)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAF)
    penulis = models.CharField(max_length=100, default="Redaksi Sekolah")
    kredit_foto = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = BeritaQuerySet.as_manager()

    class Meta:
        ordering = ["-tanggal_terbit", "-id"]
        verbose_name_plural = "Berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Berita, self.judul, self.pk, max_length=180)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    waktu_selesai = models.DateTimeField(blank=True, null=True)
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField()
    penyelenggara = models.CharField(max_length=120, blank=True)

    class Meta:
        ordering = ["-waktu_mulai"]
        verbose_name_plural = "Agenda"

    def __str__(self):
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=120)
    email = models.EmailField()
    subjek = models.CharField(max_length=180)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim"]
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"

    def __str__(self):
        return f"{self.subjek} — {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"

    def __str__(self):
        return self.nama