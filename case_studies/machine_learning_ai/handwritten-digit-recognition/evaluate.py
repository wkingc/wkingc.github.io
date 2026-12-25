"""Run with Python 3.13, TensorFlow 2.21.0 and Keras 3.16.0.

The first run downloads MNIST. Numerical results may vary across platforms.
"""
import numpy as np
import tensorflow as tf
from tensorflow import keras

keras.utils.set_random_seed(42)
tf.config.experimental.enable_op_determinism()
(train, labels), (test, actual) = keras.datasets.mnist.load_data()

# Keep the original 0–255 pixel scale used in the presentation.
model = keras.Sequential([
    keras.layers.Dense(512, activation="relu"),
    keras.layers.Dense(10, activation="softmax"),
])
model.compile(loss="sparse_categorical_crossentropy",
              optimizer="rmsprop", metrics=["accuracy"])
model.fit(train.reshape(-1, 784), labels, epochs=5, batch_size=128, verbose=2)

scores = model.predict(test.reshape(-1, 784), verbose=0)
predicted = scores.argmax(axis=1)
matrix = np.zeros((10, 10), dtype=int)
np.add.at(matrix, (actual, predicted), 1)
print("Rows are true digits, columns are predicted digits")
print(matrix)
print(f"Test accuracy {matrix.trace() / matrix.sum():.2%}")
for i in (2979, 1343, 4000):
    print(f"Image {i}, label {actual[i]}, prediction {predicted[i]}, "
          f"score for 4 {scores[i, 4]:.1%}")
