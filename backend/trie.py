class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class SimpleTrie:
    def __init__(self):
        self.root = TrieNode()
    
    def insert(self, word):
        node = self.root
        for char in word:
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]
        node.is_end = True
    
    def get_suggestions(self, prefix, max_results=10):
        node = self.root
        for char in prefix:
            if char not in node.children:
                return []
            node = node.children[char]
        
        results = []
        self._dfs(node, prefix, results, max_results)
        return results
    
    def _dfs(self, node, current, results, max_results):
        if len(results) >= max_results:
            return
        
        if node.is_end:
            results.append(current)
        
        for char in sorted(node.children.keys()):
            self._dfs(node.children[char], current + char, results, max_results)
