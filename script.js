document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('youtube-url');
    const getBtn = document.getElementById('get-thumbnail');
    const errorMsg = document.getElementById('error-message');
    const previewSection = document.getElementById('preview-section');
    const thumbnailPreview = document.getElementById('thumbnail-preview');
    const downloadBtn = document.getElementById('download-btn');

    let currentVideoId = '';

    /**
     * YouTubeのURLからビデオIDを抽出する
     * @param {string} url 
     * @returns {string|null} ビデオIDまたはnull
     */
    function extractVideoId(url) {
        const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const match = url.match(regex);
        return match ? match[1] : null;
    }

    /**
     * サムネイルを取得して表示する
     */
    function fetchThumbnail() {
        const url = urlInput.value.trim();
        const videoId = extractVideoId(url);

        if (!videoId) {
            errorMsg.classList.remove('hidden');
            previewSection.classList.add('hidden');
            return;
        }

        errorMsg.classList.add('hidden');
        currentVideoId = videoId;

        // maxresdefault.jpg を設定
        const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
        
        // プレビュー表示
        thumbnailPreview.src = thumbnailUrl;
        previewSection.classList.remove('hidden');

        // スムーズにスクロール
        previewSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    /**
     * 画像をダウンロードする
     */
    async function downloadImage() {
        if (!currentVideoId) return;

        const imageUrl = `https://img.youtube.com/vi/${currentVideoId}/maxresdefault.jpg`;
        
        try {
            // Fetch APIを使用して画像をBlobとして取得（CORS対応が必要な場合がある）
            // 注意: img.youtube.com は通常のfetchではCORSエラーになる可能性があるため、
            // その場合は新しいタブで開くか、canvas経由でのダウンロードを試みる。
            // ここでは最も信頼性の高い方法として、fetchを試み、失敗したら別タブで開く。
            
            const response = await fetch(imageUrl);
            if (!response.ok) throw new Error('CORS or Network error');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `youtube_thumbnail_${currentVideoId}.jpg`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

        } catch (error) {
            console.warn('Direct download failed, opening in new tab instead.', error);
            // 代替手段: 画像を新しいタブで開く
            const a = document.createElement('a');
            a.href = imageUrl;
            a.target = '_blank';
            a.download = `youtube_thumbnail_${currentVideoId}.jpg`;
            a.click();
            
            alert('ブラウザのセキュリティ制限により直接ダウンロードできませんでした。画像が新しいタブで開かれましたので、右クリックして「名前を付けて保存」してください。');
        }
    }

    // イベントリスナー
    getBtn.addEventListener('click', fetchThumbnail);

    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            fetchThumbnail();
        }
    });

    downloadBtn.addEventListener('click', downloadImage);

    // 入力時にエラーメッセージを消す
    urlInput.addEventListener('input', () => {
        errorMsg.classList.add('hidden');
    });
});
