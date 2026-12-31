#!/usr/bin/env bash
# One-time optional build host setup. Re-running in an intact cache needs no network.
set -euo pipefail
: "${REUSE_DATA:?Set REUSE_DATA to an absolute directory outside Git}"
[[ $REUSE_DATA = /* ]]
mkdir -p "$REUSE_DATA"
cd "$REUSE_DATA"
fetch(){
    if ! test -f "$1"; then
        curl --fail --silent --show-error --location --retry 2 "$2" -o "$1.tmp"
        echo "$3  $1.tmp" | sha256sum -c -
        mv "$1.tmp" "$1"
    fi
    echo "$3  $1" | sha256sum -c -
}
base=https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora
fetch wordnet.zip "$base/wordnet.zip" cbda5ea6eef7f36a97a43d4a75f85e07fccbb4f23657d27b4ccbc93e2646ab59
fetch omw-1.4.zip "$base/omw-1.4.zip" 3b941e664852f3297b6040236626065796a2aaf7d7f9eec8779a3beaa1096c2d
fetch fr.tsv https://www.lexique.org/databases/Lexique383/Lexique383.tsv 637ba37a767a66679c48371d673ece50cbf541b49a4e40e598963d4f3fbce52b
if [[ ${REUSE_LIGHT:-0} == 1 ]]; then exit 0; fi
fetch es-fr.zip https://object.pouta.csc.fi/OPUS-Tatoeba/v2023-04-12/moses/es-fr.txt.zip 4c0f6b7d034ba37dce35b34bc1e81ade975accbddc7ea17d77dceb9da061e95e
base=https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2/resolve/2c4055b12046f11709e9df2c122e59ffbdc2f900
fetch tokenizer.json "$base/tokenizer.json" b60b6b43406a48bf3638526314f3d232d97058bc93472ff2de930d43686fa441
fetch model.onnx "$base/onnx/model_quantized.onnx" 66fc00f5f29afcaff34092e1bdd20008ca3918265a82fb9695a551e510cc4ebc
if ! test -f env/ready; then
    python3 -m venv env
    env/bin/python -m pip install --disable-pip-version-check --no-cache-dir --only-binary=:all: \
        numpy==2.3.5 onnxruntime==1.22.1 tokenizers==0.21.4
    touch env/ready
fi
if [[ ${REUSE_LM:-0} == 1 ]]; then
    fetch small.gguf https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf 6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e
    if ! test -f env/lm-ready; then
        env/bin/python -m pip install --no-cache-dir --only-binary=:all: https://github.com/abetlen/llama-cpp-python/releases/download/v0.3.24/llama_cpp_python-0.3.24-py3-none-manylinux_2_17_x86_64.manylinux2014_x86_64.whl
        touch env/lm-ready
    fi
fi
if [[ ${REUSE_NLI:-0} == 1 ]]; then
    base=https://huggingface.co/MoritzLaurer/mDeBERTa-v3-base-mnli-xnli/resolve/8adb042d524ecd5c26d3e3ba0e3fbcf7e2d0864c
    fetch nli.json "$base/tokenizer.json" 3aca3ce69a0a35aeb144a52c4f1d41c4246b8785f8f398315cc8fb6b24057810
    fetch nli.onnx "$base/onnx/model_quantized.onnx" 27c39e884c14b03cf46cfc5485971b6db70ff330220d93dfe729c63fde43af0e
fi
