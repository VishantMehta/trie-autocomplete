from flask import Flask, request, jsonify
from flask_cors import CORS
from trie import SimpleTrie

app = Flask(__name__)
CORS(app)

trie = SimpleTrie()
try:
    with open('words.txt', 'r') as f:
        for word in f:
            trie.insert(word.strip().lower())
except FileNotFoundError:
    print("⚠ words.txt not found — no suggestions loaded.")

@app.route('/suggestions', methods=['GET'])
def get_suggestions():
    prefix = request.args.get('prefix', '').lower()
    limit = int(request.args.get('limit', '10'))
    suggestions = trie.get_suggestions(prefix, limit)
    return jsonify({"suggestions": suggestions})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
