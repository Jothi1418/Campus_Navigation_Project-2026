async function findPath() {
    const start = document.getElementById("start").value;
    const end = document.getElementById("end").value;
    const result = document.getElementById("result");

    document.querySelectorAll(".place").forEach(item => {
        item.classList.remove("active", "start-point", "end-point");
    });

    document.querySelectorAll(".roads line").forEach(item => {
        item.style.stroke = "";
        item.style.strokeWidth = "";
    });

    if (start === end) {
        result.innerHTML = "Please select different locations.";
        return;
    }

    result.innerHTML = "Finding shortest path...";

    try {
        const response = await fetch("/find_path", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ start, end })
        });

        if (!response.ok) {
            throw new Error("Server error: " + response.status);
        }

        const data = await response.json();

        if (data.error) {
            result.innerHTML = data.error;
            return;
        }

        if (!Array.isArray(data.path) || data.path.length === 0) {
            throw new Error("Invalid path received");
        }

        const path = data.path;

        path.forEach((place, index) => {
            const id = place.toLowerCase().replaceAll(" ", "-");
            const location = document.getElementById("place-" + id);

            if (location) {
                location.classList.add("active");

                const circle = location.querySelector("circle");

                if (circle) {
                    if (index === 0) {
                        circle.style.fill = "#2563eb";
                    } else if (index === path.length - 1) {
                        circle.style.fill = "#dc2626";
                    } else {
                        circle.style.fill = "#16a34a";
                    }
                }
            }
        });

        const startId = "place-" + start.toLowerCase().replaceAll(" ", "-");
        const endId = "place-" + end.toLowerCase().replaceAll(" ", "-");

        document.getElementById(startId)?.classList.add("start-point");
        document.getElementById(endId)?.classList.add("end-point");

        for (let i = 0; i < path.length - 1; i++) {
            const first = path[i].toLowerCase().replaceAll(" ", "-");
            const second = path[i + 1].toLowerCase().replaceAll(" ", "-");

            const edge =
                document.getElementById("edge-" + first + "-" + second) ||
                document.getElementById("edge-" + second + "-" + first);

            if (edge) {
                edge.style.stroke = "#16a34a";
                edge.style.strokeWidth = "12";
            }
        }

        result.innerHTML = "Shortest Path: " + path.join(" → ");

        document.getElementById("startLocation").innerHTML =
            "Starting Point: " + start;

        document.getElementById("endLocation").innerHTML =
            "Destination: " + end;

        document.getElementById("totalDistance").innerHTML =
            "Total Distance: " + data.distance + " meters";

        document.getElementById("totalLocations").innerHTML =
            "Locations Covered: " + path.length;

    } catch (error) {
        console.error("Path finding error:", error);
        result.innerHTML = "Unable to find path. Please try again.";
    }
}
