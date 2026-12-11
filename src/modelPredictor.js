export function predictGesture(model, features) {
  const votes = {};

  for (const tree of model.trees) {
    let node = 0;

    while (tree.children_left[node] !== -1) {
      const featureIndex = tree.feature[node];
      const threshold = tree.threshold[node];

      if (features[featureIndex] <= threshold) {
        node = tree.children_left[node];
      } else {
        node = tree.children_right[node];
      }
    }

    const values = tree.value[node][0];

    let classIndex = 0;

    for (let i = 1; i < values.length; i++) {
      if (values[i] > values[classIndex]) {
        classIndex = i;
      }
    }

    const label = model.classes[classIndex];

    votes[label] = (votes[label] || 0) + 1;
  }

  let bestGesture = null;
  let bestVotes = -1;

  for (const [gesture, count] of Object.entries(votes)) {
    if (count > bestVotes) {
      bestVotes = count;
      bestGesture = gesture;
    }
  }

  const confidence = bestVotes / model.trees.length;

  return {
    gesture: bestGesture,
    confidence: confidence
  };
}