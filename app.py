from flask import Flask, render_template, request, jsonify
import heapq

app = Flask(__name__)

# Campus locations and sample distances
graph = {
    "Main Gate": {
        "Admin Block": 100,
        "Library": 200
    },
    "Admin Block": {
        "Main Gate": 100,
        "Library": 80,
        "CSE Block": 150
    },
    "Library": {
        "Main Gate": 200,
        "Admin Block": 80,
        "Computer Lab": 100,
        "Canteen": 120
    },
    "CSE Block": {
        "Admin Block": 150,
        "Computer Lab": 70
    },
    "Computer Lab": {
        "CSE Block": 70,
        "Library": 100,
        "Canteen": 90
    },
    "Canteen": {
        "Library": 120,
        "Computer Lab": 90
    }
}

def dijkstra(start, end):
    distances = {place: float("inf") for place in graph}
    distances[start] = 0

    previous = {}
    queue = [(0, start)]

    while queue:
        current_distance, current = heapq.heappop(queue)

        if current_distance > distances[current]:
            continue

        if current == end:
            break

        for neighbor, weight in graph[current].items():
            new_distance = current_distance + weight

            if new_distance < distances[neighbor]:
                distances[neighbor] = new_distance
                previous[neighbor] = current
                heapq.heappush(queue, (new_distance, neighbor))

    path = []
    current = end

    while current in previous:
        path.append(current)
        current = previous[current]

    path.append(start)
    path.reverse()

    return path, distances[end]


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/find_path", methods=["POST"])
def find_path():
    data = request.get_json()

    start = data.get("start")
    end = data.get("end")

    if start not in graph or end not in graph:
        return jsonify({"error": "Invalid location"}), 400

    if start == end:
        return jsonify({"error": "Select different locations"}), 400

    path, distance = dijkstra(start, end)

    return jsonify({
        "path": path,
        "distance": distance
    })


if __name__ == "__main__":
    app.run(debug=True)
