"""HealthCheck machine-learning package (preprocessing, training, evaluation, inference)."""

import warnings

# pgmpy 1.x emits a FutureWarning about a deprecated *internal* import path at
# import time; it is unrelated to this project's code.
warnings.filterwarnings("ignore", category=FutureWarning, module=r"pgmpy\..*")
